import * as T from 'three';

// Resample the final sleeve profile, including its existing cuff, colour and UV breaks.
export function refineArm(mesh,length){
 const old=mesh.geometry,p=old.attributes.position,n=p.count/41;
 if(!Number.isInteger(n))return;
 const rows=[[0,0,0]];
 for(let j=1;j<n;j++){
   const a=p.getY(j-1),b=p.getY(j);
   const steps=a<length*.86&&b>length*.16?Math.max(1,Math.ceil((b-a)/.014)):1;
   for(let k=1;k<=steps;k++)rows.push([j-1,j,k/steps]);
 }
 const g=new T.LatheGeometry(rows.map(([a,b,t])=>new T.Vector2(
   T.MathUtils.lerp(p.getZ(a),p.getZ(b),t),T.MathUtils.lerp(p.getY(a),p.getY(b),t))),40);
 for(const key of ['uv','color']){
   const attr=old.attributes[key];if(!attr)continue;
   const d=attr.itemSize,values=[];
   for(let i=0;i<=40;i++)for(const [a,b,t] of rows)for(let c=0;c<d;c++)
     values.push(T.MathUtils.lerp(attr.array[(i*n+a)*d+c],attr.array[(i*n+b)*d+c],t));
   g.setAttribute(key,new T.Float32BufferAttribute(values,d));
 }
 mesh.geometry=g;old.dispose();
}

// The IK chain still controls the wrist and ankle. Parallel helper bones
// carry circular sections along an arc tangent to the two straight segments.
export function makeBend(upper,lower,span,joint,bones,positions){
 const pivot=lower.position.clone(),direction=pivot.clone().normalize(),radius=pivot.length()*span;
 const nodes=[upper];
 for(let i=1;i<8;i++)nodes.push(joint('Round'+i+'_'+lower.name,upper,positions[bones.indexOf(lower)]));
 nodes.push(lower);
 const ids=nodes.map(b=>bones.indexOf(b));
 const out=new T.Vector3(),mid=new T.Vector3(),normal=new T.Vector3(),offset=new T.Vector3(),radial=new T.Vector3();
 const swing=new T.Quaternion(),twist=new T.Quaternion(),q=new T.Quaternion();
 function update(){
   out.copy(direction).applyQuaternion(lower.quaternion);
   const half=.5*direction.angleTo(out);
   mid.copy(out).add(direction).normalize();
   normal.copy(out).sub(direction).normalize();
   swing.setFromUnitVectors(direction,out);
   twist.copy(swing).invert().multiply(lower.quaternion);
   const arcRadius=half<1e-5?0:radius/Math.tan(half);
   for(let j=1;j<8;j++){
     const bone=nodes[j],u=j/8,a=(2*u-1)*half;
     bone.quaternion.identity().slerp(swing,u).multiply(q.identity().slerp(twist,u));
     if(half<1e-5){bone.position.copy(pivot);continue}
     offset.copy(normal).multiplyScalar(radius*Math.sin(half)+arcRadius*(Math.cos(half)-Math.cos(a)))
       .addScaledVector(mid,arcRadius*Math.sin(a));
     radial.copy(direction).applyQuaternion(bone.quaternion);
     bone.position.copy(pivot).add(offset).addScaledVector(radial,-radius*(2*u-1));
   }
 }
 function bind(t,i,indices,weights){
   const u=T.MathUtils.clamp(4+4*(t-1)/span,0,8),j=Math.min(7,Math.floor(u));
   indices[i*4]=ids[j];indices[i*4+1]=ids[j+1];weights[i*4]=1-(u-j);weights[i*4+1]=u-j;
 }
 return {upper,lower,helpers:nodes.slice(1,-1),update,bind};
}
