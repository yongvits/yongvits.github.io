import * as T from 'three';
import {microSurface808} from './shoe-material808.js';

// Cross sections run from the flat contact patch to the instep.
// Keep the heel under the shin and roll the toe towards the ankle.
export function originalFoot(body,mat,x,scale,ankleRadius,soleColor){
 const {x:sx,y:sy,z:sz}=body.scale;
 const width=Math.min(Math.abs(x)*sx*.987,Math.max(.112*scale,ankleRadius*sx*1.145));
 const heel=Math.max(.115*scale,ankleRadius*sz*1.18);
 const toe=Math.max(.202*scale,heel+.069*scale);
 const pivot=.068*scale;
 const rows=[[0,0,0,0],[0,.87,.90,.93],[.004,.95,.967,.971],[.012,.99,.995,.99],
 [.021,1,1,1],[.034,1,1,.996],[.051,.996,1,.968],[.068,.986,1,.927],
 [.083,.975,.998,.859],[.096,.986,.998,.779],[.107,.983,.994,.714],
 [.115,.978,.99,.68],[.12,.957,.967,.65],[.123,.916,.93,.62],[.123,0,0,0]];
 const g=new T.LatheGeometry(rows.map(([h,w])=>new T.Vector2(w,h)),64);
 const p=g.attributes.position;
 for(let i=0;i<p.count;i++){
   const [h,w,back,front]=rows[i%rows.length],angle=Math.floor(i/rows.length)*Math.PI/32;
   const a=Math.sin(angle),b=Math.cos(angle);
   const z=(toe*front-heel*back)/2+(toe*front+heel*back)/2*Math.sign(b)*Math.abs(b)**.91;
   p.setXYZ(i,width*w*Math.sign(a)*Math.abs(a)**.91*(1+.055*b),h*scale-pivot,z);
 }
 g.computeVertexNormals();
 const n=g.attributes.normal;
 for(let j=0;j<rows.length;j++){
   const k=j+64*rows.length,v=new T.Vector3().fromBufferAttribute(n,j).add(new T.Vector3().fromBufferAttribute(n,k)).normalize();
   n.setXYZ(j,v.x,v.y,v.z);n.setXYZ(k,v.x,v.y,v.z);
 }
 for(let i=0;i<p.count;i+=rows.length){n.setXYZ(i,0,-1,0);n.setXYZ(i+rows.length-1,0,1,0)}
 const finish=microSurface808(mat,'leather',2,2);
 if(soleColor){
  const soleTint=new T.Color(soleColor),upperTint=mat.color.clone(),rgb=[];
  for(let i=0;i<p.count;i++){
   const h=rows[i%rows.length][0],blend=T.MathUtils.smoothstep(h,.012,.026);
   rgb.push(...soleTint.clone().lerp(upperTint,blend).toArray());
  }
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));finish.color.set('#ffffff');finish.vertexColors=true;
 }
 const mesh=new T.Mesh(g,finish);
 mesh.name='Shoe';mesh.position.set(x,pivot/sy,0);mesh.scale.set(1/sx,1/sy,1/sz);body.add(mesh);
}
