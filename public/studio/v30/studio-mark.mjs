// The three disconnected contours come directly from the Memento aperture
// used in the dock and the home scene. The two concave elbows each split
// into two convex quads. Never span the negative spaces with a triangle.
import {apertures} from '../../js/seta-forms.mjs';
import {col} from './studio-roads.mjs';

const mark=apertures[0];
const faces=[
  [[0,1,2,3],[0,3,4,5]],
  [[0,1,4,5],[1,2,3,4]],
  [[0,1,2,3]]
];
const span=mark[2][1][1]-mark[2][3][1];

// Build the bevel once. Its edge stays inside the original outlines, so
// the diagonal is always separate from the left and right arms.
function bevel(points,width){
  const area=points.reduce((sum,[x,y],i)=>{
    const [u,v]=points[(i+1)%points.length];
    return sum+x*v-y*u;
  },0);
  const inward=points.map(([x,y],i)=>{
    const [u,v]=points[(i+1)%points.length];
    const k=Math.sign(area)/Math.hypot(u-x,v-y);
    return [(y-v)*k,(u-x)*k];
  });
  return points.map(([x,y],i)=>{
    const [a,b]=inward.at(i-1),[c,d]=inward[i];
    const step=width/(1+a*c+b*d);
    return [x+(a+c)*step,y+(b+d)*step];
  });
}
const profiles=mark.map(points=>({outline:points,inner:bevel(points,.0135)}));

export function mementoMark(batch,[x,y,z],height,projected=false){
  const scale=height/span,tilt=projected ? .285 : 0;
  const cos=Math.cos(tilt),sin=Math.sin(tilt);
  const face=col(12),rim=col(12),side=col(projected?12:15);
  // Same animated, depth-tested scanline band as the other light sculptures.
  // Leave the bevel continuous at distance, also on the software renderer.
  if(projected){face[1]=.9966;face[3]=.999}
  function at([u,v],d){
    return [x+u*scale,y+v*cos*scale,z+(d-v*sin)*scale];
  }
  profiles.forEach(({outline,inner},part)=>{
    const top=inner.map(p=>at(p,.004));
    const edge=outline.map(p=>at(p,0));
    const back=outline.map(p=>at(p,projected?-.012:-.024));
    for(const [a,b,c,d] of faces[part]){
      batch.quad(top[a],top[b],top[c],top[d],face);
      batch.quad(back[d],back[c],back[b],back[a],face);
    }
    for(let i=0;i<edge.length;i++){
      const j=(i+1)%edge.length;
      batch.quad(edge[i],edge[j],top[j],top[i],rim);
      batch.quad(back[i],back[j],edge[j],edge[i],side);
    }
  });
}
