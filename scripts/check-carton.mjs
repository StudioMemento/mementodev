// Test the volumes used in board.js, including the 0.016 thickness of the stock.
// A shared edge or hinge is valid. Only an overlap of the two interiors fails.
import {Vector3} from 'three'
import assert from 'node:assert/strict'
const diff=(a,b)=>a.clone().sub(b)
function panel(f){
 const p=f.p.map(([x,y,z])=>new Vector3(x,-y,z))
 if(f.flip)p.reverse()
 const normal=diff(p[3],p[0]).cross(diff(p[1],p[0])).normalize()
 const edges=p.map((v,i)=>diff(v,p[(i+1)%4]).normalize())
 const points=[...p,...p.map(v=>v.clone().addScaledVector(normal,-.016))]
 const axes=[normal,...edges.map(e=>e.clone().cross(normal))]
 return {name:(f.lid?'lid':'base')+'.'+f.id+' '+f.key,points,edges:[...edges,normal],axes}
}
function separate(a,b){
 function test(axis){
  if(axis.lengthSq()<1e-14)return false
  let l=Infinity,r=-Infinity,s=Infinity,t=-Infinity
  for(let i=0;i<8;i++){
   const x=a.points[i].dot(axis),y=b.points[i].dot(axis)
   l=Math.min(l,x);r=Math.max(r,x);s=Math.min(s,y);t=Math.max(t,y)
  }
  return Math.min(t,r)-Math.max(l,s)<1e-6*axis.length()
 }
 if(a.axes.some(test)||b.axes.some(test))return true
 for(const u of a.edges)for(const v of b.edges)if(test(new Vector3().crossVectors(u,v)))return true
 return false
}
export function checkPanels(faces,t){
 const list=faces.map(panel)
 for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++)
  assert.ok(separate(list[i],list[j]),'Carton collision '+t+' '+list[i].name+' / '+list[j].name)
}
