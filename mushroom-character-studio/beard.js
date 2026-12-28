export const styles={off:'None',christmasSantaBeard:'Santa beard',stache:'Moustache',handle:'Handlebar',pencil:'Pencil',walrus:'Walrus',horseshoe:'Horseshoe',chevron:'Chevron',curl:'Imperial',patch:'Soul patch',goatee:'Goatee',combo:'Van Dyke',strap:'Chin strap',boxed:'Boxed beard',full:'Full beard',duck:'Ducktail',chops:'Sideburns',anchor:'Anchor',short:'Short beard'};
import * as T from 'three';
import {crossSection} from './faces.js?v=53.0';
export function beard(parent,state,mat,depth){
 const id=state.facialHair, mouth=1.06+(state.mouthY-50)*.0018;
 const vertices=[],indices=[];
 function patch(cols,rows,fn){
  const start=vertices.length/3;
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   vertices.push(...fn(i/cols,j/rows));
   if(i*j){const k=start+j*(cols+1)+i;indices.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1)}
  }
 }
 const shapes={
  full:[1.52,.92,.448,1.43],boxed:[1.43,.88,.54,1.35],strap:[1.49,.675,.515,1.4],
  short:[1.10,.82,.48,1.05],duck:[1.42,.90,.431,1.32],anchor:[.84,.81,.60,1.04],
  combo:[.34,.91,.52,.78],goatee:[.47,.89,.49,.75],patch:[.142,.93,.774,.92]
 };
 if(shapes[id]){
  const [span,top,base,edge]=shapes[id];
  patch(96,30,(u,v)=>{
   const angle=span*(2*u-1),t=Math.abs(2*u-1);
   const mid=Math.min(top,mouth-.135);
   const high=mid+(edge-mid)*t**2.2+.045*Math.exp(-90*t*t);
   const low=base+(id==='duck'?.19*t*(1-t):0)+(edge-base-.055)*t**3.35;
   const y=low+v*(high-low),radius=Math.sqrt(1-(y-1.43)**2);
   const thick=.009+Math.sin(Math.PI*v)*(.018+(id==='duck'?.095*(1-t)**2:0));
   return [(.79*crossSection(state.face,y-1.43,state.jaw,state)*radius+thick)*Math.sin(angle),y-thick*(1-v),(.70*radius+thick)*Math.cos(angle)];
  });
 }
 if(id==='chops')for(const sign of [-1,1])patch(18,28,(u,v)=>{
  const a=sign*1.24+(u-.5)*(.24+.08*v),y=.98+.45*v+.055*(2*u-1)**2,r=Math.sqrt(1-(y-1.43)**2);
  return [(.79*crossSection(state.face,y-1.43,state.jaw,state)*r+.012)*Math.sin(a),y,(.70*r+.012)*Math.cos(a)];
 });
 if(!['patch','goatee','strap','chops','short'].includes(id)){
  const wide={walrus:.26,pencil:.196,handle:.29,curl:.29,horseshoe:.237}[id]||.225;
  const h={walrus:.062,pencil:.012,chevron:.045,handle:.038}[id]||.031;
  const center=Math.min(mouth+.132,1.312+(state.noseY-50)*.0018-.056);
  patch(108,12,(u,v)=>{
   const x=(2*u-1)*wide,t=Math.abs(2*u-1);
   const rise=id==='handle'?.122*t**6:id==='curl'?.077*t**9:id==='horseshoe'?-.146*t**10:0;
   const width=h*Math.sqrt(1-t**4)*(1-.35*Math.exp(-130*t*t));
   const y=center+.011*Math.sin(t*Math.PI*2)-.023*t*t+rise+(2*v-1)*width;
   return [x,y,depth(x,y)+.009+width*.57*Math.sin(Math.PI*v)];
  });
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();
 const mesh=new T.Mesh(g,mat);mesh.name='Facial hair';parent.add(mesh);
}
