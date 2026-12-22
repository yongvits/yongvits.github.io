import * as T from 'three';

// A shared rim joins the shaft to each hemisphere, with a single vertex
// at each pole. All expressions keep the same vertex order.
export function lipStroke(curve,radius,steps=48){
  const sides=16,cap=6,frames=curve.computeFrenetFrames(steps,false);
  const xyz=[],tri=[];
  const point=new T.Vector3(),center=new T.Vector3();
  function ring(i,a){
    const start=xyz.length/3;
    center.copy(curve.getPointAt(i/steps)).addScaledVector(frames.tangents[i],radius*Math.sin(a));
    for(let j=0;j<sides;j++){
      const theta=j*2*Math.PI/sides,r=radius*Math.cos(a);
      point.copy(center).addScaledVector(frames.normals[i],r*Math.cos(theta))
        .addScaledVector(frames.binormals[i],r*Math.sin(theta)).toArray(xyz,xyz.length);
      const u=start+j,v=start+(j+1)%sides;
      if(start===1)tri.push(0,v,u);
      else tri.push(u-sides,v-sides,u,v-sides,v,u);
    }
  }
  curve.getPointAt(0).addScaledVector(frames.tangents[0],-radius).toArray(xyz,0);
  for(let i=1;i<cap;i++)ring(0,(i/cap-1)*Math.PI/2);
  for(let i=0;i<=steps;i++)ring(i,0);
  for(let i=1;i<cap;i++)ring(steps,i/cap*Math.PI/2);
  const last=xyz.length/3;
  curve.getPointAt(1).addScaledVector(frames.tangents[steps],radius).toArray(xyz,xyz.length);
  for(let j=0;j<sides;j++)tri.push(last-sides+j,last-sides+(j+1)%sides,last);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(tri);g.computeVertexNormals();
  return g;
}
