import {vertices, indices, ranges} from "./bloom-masks.mjs";

// The software renderer stores (1 - depth) / clipW, affine in screen space.
// Against that same buffer, an emitter behind furniture never seeds the filter.
const thresholds=[.34,.48,.58,.77], strengths=[.70,.40,.19,.075];
const weights=[.227028,.194594,.121622,.054054,.016216];
function cameraKey(a){
    return [a.w,a.h,a.inside,...a.right,...a.up,...a.back,...a.offset,a.eyeDepth,a.base,a.slope].join(",");
}
export function createSoftwareBloom(){
    let last="", lastTime=-Infinity, fw=0,fh=0,w=0,h=0;
    let tag,covered,source,tmp,glow,activeRows,x0,x1,y0,y1,coverageCount=0;
    let pixelIndices, pixelColours, litPixels=0;
    const projected=new Float32Array(vertices.length);
    function allocate(frame){
        if(fw===frame.w && fh===frame.h)return;
        fw=frame.w;fh=frame.h;
        const scale=Math.max(2,Math.ceil(fh/260),Math.ceil(fw/670));
        w=Math.ceil(fw/scale);h=Math.ceil(fh/scale);
        tag=new Uint8Array(fw*fh);covered=new Int32Array(fw*fh);
        pixelIndices=new Uint32Array(Math.min(fw*fh,65536));pixelColours=new Uint32Array(pixelIndices.length);
        source=new Float32Array(w*h*3);tmp=new Float32Array(source.length);glow=new Uint8Array(source.length);
        activeRows=new Uint8Array(h);
    }
    function compute(a,rgba,zbuffer,reproject){
        source.fill(0);tmp.fill(0);glow.fill(0);activeRows.fill(0);
        const {right,up,back,offset,eyeDepth,base,slope}=a;
        x0=w;y0=h;x1=-1;y1=-1;
        if(reproject){
        tag.fill(0);let count=0;
        for(const [vstart,vcount,istart,icount,mode] of ranges){
            if((mode===1 && !a.inside)||(mode===2 && a.inside))continue;
            let xmax=-Infinity,xmin=Infinity,ymin=Infinity,ymax=-Infinity;
            for(let i=vstart;i<vstart+vcount;i++){
                const j=i*4, x=vertices[j]*.001,y=vertices[j+1]*.001,z=vertices[j+2]*.001;
                const d=eyeDepth-(back[0]*x+back[1]*y+back[2]*z);
                const clip=base+slope*d;
                const px=fw*.5+(right[0]*x+right[1]*y+right[2]*z-offset[0])*fh*.5/clip;
                const py=fh*.5-(up[0]*x+up[1]*y+up[2]*z-offset[1])*fh*.5/clip;
                projected[j]=px;projected[j+1]=py;projected[j+2]=(1-d)/clip;
                projected[j+3]=d>.035?(.011*(base+slope)/(clip*clip)):0;
                xmax=Math.max(xmax,px);xmin=Math.min(xmin,px);ymax=Math.max(ymax,py);ymin=Math.min(ymin,py);
            }
            if(xmax<0||ymax<0||xmin>fw||ymin>fh)continue;
            const kind=vertices[vstart*4+3]+1;
            for(let i=istart;i<istart+icount;i+=3){
                const p0=indices[i]*4,p1=indices[i+1]*4,p2=indices[i+2]*4;
                // Typical close inspection stays at least 40 cm from the lens.
                // A face crossing the near plane is clipped by the actual scene
                // colour/depth lookup; retain portions in front of the camera.
                if(!projected[p0+3]&&!projected[p1+3]&&!projected[p2+3])continue;
                const ax=projected[p0],ay=projected[p0+1],bx=projected[p1],by=projected[p1+1],cx=projected[p2],cy=projected[p2+1];
                const det=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);
                if(Math.abs(det)<.00001)continue;
                const lx=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5)),hx=Math.min(fw-1,Math.floor(Math.max(ax,bx,cx)-.5));
                const ly=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5)),hy=Math.min(fh-1,Math.floor(Math.max(ay,by,cy)-.5));
                const dbx=(cy-ay)/det,dby=(ax-cx)/det,dcx=(ay-by)/det,dcy=(bx-ax)/det;
                const z0=projected[p0+2],zB=projected[p1+2]-z0,zC=projected[p2+2]-z0;
                const tol=Math.max(projected[p0+3],projected[p1+3],projected[p2+3]);
                for(let y=ly;y<=hy;y++){
                    let b=(lx+.5-ax)*dbx+(y+.5-ay)*dby,c=(lx+.5-ax)*dcx+(y+.5-ay)*dcy;
                    let p=y*fw+lx;
                    for(let x=lx;x<=hx;x++,p++,b+=dbx,c+=dcx){
                        if(b<-.00001||c<-.00001||b+c>1.00001)continue;
                        const z=z0+b*zB+c*zC, sampled=zbuffer[p];
                        if(sampled< -1e5||z+tol<sampled||sampled+tol*6<z)continue;
                        if(!tag[p])covered[count++]=p;
                        if(!tag[p]||kind<tag[p])tag[p]=kind;
                    }
                }
            }
        }
        coverageCount=count;
        }
        const footprint=w*h/(fw*fh);
        for(let i=0;i<coverageCount;i++){
            const p=covered[i],off=4*p,kind=tag[p]-1,threshold=thresholds[kind];
            const lum=Math.max(rgba[off],rgba[off+1],rgba[off+2])/255.;
            if(lum<=threshold||!rgba[off+3])continue;
            const k=(lum-threshold)/(1-threshold)*strengths[kind]*footprint*(rgba[off+3]/255);
            const py=Math.floor(p/fw), xx=Math.floor((p-py*fw+.5)*w/fw),yy=Math.floor((py+.5)*h/fh);
            const q=(yy*w+xx)*3;
            source[q]+=rgba[off]*k;source[q+1]+=rgba[off+1]*k;source[q+2]+=rgba[off+2]*k;
            activeRows[yy]=1;x0=Math.min(x0,xx);x1=Math.max(x1,xx);y0=Math.min(y0,yy);y1=Math.max(y1,yy);
        }
        if(x1<0)return;
        x0=Math.max(0,x0-5);x1=Math.min(w-1,x1+5);y0=Math.max(0,y0-5);y1=Math.min(h-1,y1+5);
        for(let y=y0;y<=y1;y++)if(activeRows[y]){
            const start=y*w;
            for(let x=x0;x<=x1;x++){
                const p=(start+x)*3;
                for(let d=-4;d<=4;d++){
                    const q=(start+Math.min(w-1,Math.max(0,x+d)))*3,k=weights[Math.abs(d)];
                    tmp[p]+=source[q]*k;tmp[p+1]+=source[q+1]*k;tmp[p+2]+=source[q+2]*k;
                }
            }
        }
        for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
            const p=(y*w+x)*3;
            let r=0,g=0,b=0;
            for(let d=-4;d<=4;d++){
                const q=(Math.min(h-1,Math.max(0,y+d))*w+x)*3,k=weights[Math.abs(d)];
                r+=tmp[q]*k;g+=tmp[q+1]*k;b+=tmp[q+2]*k;
            }
            glow[p]=Math.round(r);glow[p+1]=Math.round(g);glow[p+2]=Math.round(b);
        }
    }
    function expand(){
        litPixels=0;
        if(x1<0)return;
        const xratio=w/fw,yratio=h/fh;
        const xmin=Math.max(0,Math.floor((x0-.5)/xratio)),xmax=Math.min(fw-1,Math.ceil((x1+1.5)/xratio));
        const ymin=Math.max(0,Math.floor((y0-.5)/yratio)),ymax=Math.min(fh-1,Math.ceil((y1+1.5)/yratio));
        for(let y=ymin;y<=ymax;y++){
            const fy=(y+.5)*yratio-.5, yi=Math.floor(fy),t=fy-yi;
            const top=Math.max(0,yi)*w,bottom=Math.min(h-1,yi+1)*w;
            for(let x=xmin;x<=xmax;x++){
                const fx=(x+.5)*xratio-.5,xi=Math.floor(fx),s=fx-xi,xl=Math.max(0,xi),xr=Math.min(w-1,xi+1);
                const a=(top+xl)*3,b=(top+xr)*3,c=(bottom+xl)*3,d=(bottom+xr)*3;
                if(!(glow[a]|glow[b]|glow[c]|glow[d]|glow[a+2]|glow[b+2]|glow[c+2]|glow[d+2]))continue;
                const ka=(1-s)*(1-t),kb=s*(1-t),kc=(1-s)*t,kd=s*t;
                const r=ka*glow[a]+kb*glow[b]+kc*glow[c]+kd*glow[d];
                const g=ka*glow[a+1]+kb*glow[b+1]+kc*glow[c+1]+kd*glow[d+1];
                const blue=ka*glow[a+2]+kb*glow[b+2]+kc*glow[c+2]+kd*glow[d+2];
                const rr=Math.round(r),gg=Math.round(g),bb=Math.round(blue);
                if(!(rr|gg|bb))continue;
                if(litPixels===pixelIndices.length){
                    const slots=Math.min(fw*fh,2*litPixels);
                    const ids=new Uint32Array(slots), col=new Uint32Array(slots);
                    ids.set(pixelIndices);col.set(pixelColours);pixelIndices=ids;pixelColours=col;
                }
                pixelIndices[litPixels]=(y*fw+x)*4;
                pixelColours[litPixels++]=rr|(gg<<8)|(bb<<16);
            }
        }
    }
    function draw(frame,rgba,depth){
        allocate(frame);
        const key=cameraKey(frame), now=performance.now();
        if(key!==last || now-lastTime>125){
            compute(frame,rgba,depth,key!==last);expand();last=key;lastTime=now;
        }
        // Static masks already hold the filtered source. An idle redraw only
        // visits pixels where at least one display code value changes.
        for(let i=0;i<litPixels;i++){
            const p=pixelIndices[i],v=pixelColours[i],r=v&255,g=(v>>8)&255,b=(v>>16)&255;
            const alpha=rgba[p+3]/255;
            if(alpha===1){
                rgba[p]+=r;rgba[p+1]+=g;rgba[p+2]+=b;
            }else{
                const out=alpha+Math.max(r,g,b)/255*(1-alpha);
                if(out>0){
                    rgba[p]=(rgba[p]*alpha+r)/out;rgba[p+1]=(rgba[p+1]*alpha+g)/out;
                    rgba[p+2]=(rgba[p+2]*alpha+b)/out;rgba[p+3]=out*255;
                }
            }
        }
    }
    return {draw};
}
