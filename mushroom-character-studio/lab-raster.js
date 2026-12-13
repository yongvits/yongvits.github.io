import * as T from 'three';
// Orthographic CPU fallback for clients without WebGL2.
export class Raster{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.scale=1}
 setPixelRatio(n){this.scale=Math.min(n,1.25)}
 setSize(w,h){this.canvas.width=w*this.scale;this.canvas.height=h*this.scale}
 render(scene,cam){
 const {width:w,height:h}=this.canvas,im=this.ctx.createImageData(w,h),data=im.data,zbuf=new Float32Array(w*h).fill(-Infinity),s=w/(cam.right-cam.left);
 scene.updateMatrixWorld();
 const v=new T.Vector3(),n=new T.Vector3(),normal=new T.Matrix3();
 scene.traverseVisible(m=>{
 if(!m.isMesh)return;
 const {attributes:a,index}=m.geometry,base=m.material.color;
 normal.getNormalMatrix(m.matrixWorld);
 const tint=m.name==='Head'&&a.color?new Float32Array(a.position.count*4):null;const verts=new Float32Array(a.position.count*4);
 for(let i=0;i<a.position.count;i++){
 v.fromBufferAttribute(a.position,i).applyMatrix4(m.matrixWorld);
 n.fromBufferAttribute(a.normal,i).applyNormalMatrix(normal);
 const k=i*4;
 verts[k]=w*.5+v.x*s;verts[k+1]=h*.5+(cam.position.y-v.y)*s;verts[k+2]=v.z;
 if(tint&&a.color)new T.Color().fromBufferAttribute(a.color,i).convertLinearToSRGB().multiplyScalar(255).toArray(tint,k);verts[k+3]=Math.sqrt((.61+.13*n.y+.56*Math.max(0,-.48*n.x+.73*n.y+.48*n.z)+.48*Math.max(0,.47*n.x+.62*n.y-.62*n.z))*(tint?1:(a.color?.getX(i)??1)));
 }
 const rgb=base.clone().convertLinearToSRGB().multiplyScalar(255);
 for(let i=0;i<(index?.count??a.position.count);i+=3){
 const A=(index?index.array[i]:i)*4,B=(index?index.array[i+1]:i+1)*4,C=(index?index.array[i+2]:i+2)*4;
 const x=verts[A],y=verts[A+1],b=verts[B],d=verts[B+1],c=verts[C],e=verts[C+1];
 const top=Math.max(0,Math.ceil(Math.min(y,d,e))),bottom=Math.min(h-1,Math.max(y,d,e));
 if(top>bottom)continue;
 const l=Math.max(0,Math.ceil(Math.min(x,b,c))),r=Math.min(w-1,Math.max(x,b,c)),det=(b-x)*(e-y)-(c-x)*(d-y);
 if(!det)continue;
 for(let j=top;j<=bottom;j++)for(let k=l;k<=r;k++){
 const u=((k-x)*(e-y)-(j-y)*(c-x))/det,t=((b-x)*(j-y)-(d-y)*(k-x))/det,f=1-u-t;
 if(u<0||t<0||f<0)continue;
 const p=j*w+k,z=f*verts[A+2]+u*verts[B+2]+t*verts[C+2];
 if(z<=zbuf[p])continue;
 zbuf[p]=z;
 const a0=f*verts[A+3]+u*verts[B+3]+t*verts[C+3];
 if(tint){for(let q=0;q<3;q++)data[p*4+q]=(tint[A+q]*f+tint[B+q]*u+tint[C+q]*t)*a0;data[p*4+3]=255;continue}data[p*4]=rgb.r*a0;data[p*4+1]=rgb.g*a0;data[p*4+2]=rgb.b*a0;data[p*4+3]=255;
 }
 }
 });
 this.ctx.putImageData(im,0,0)
 }
}
