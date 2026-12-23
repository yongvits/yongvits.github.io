// A walkable city chart is bent around a real planet. y is height above the
// curved ground; x/z continue to drive the existing collision/rail simulation.
import * as T from 'three';
export const globeRadius78=13.2;
const R=globeRadius78;
export function globePoint78(x,y,z,out=new T.Vector3()){
 const d=Math.hypot(x,z),a=d/R,r=R+y,k=d>1e-7?Math.sin(a)/d:1/R;
 return out.set(r*x*k,r*Math.cos(a)-R,r*z*k);
}
export function globeFrame78(x,z){
 const d=Math.hypot(x,z),a=d/R,sa=Math.sin(a),ca=Math.cos(a);
 if(d<1e-6)return {up:new T.Vector3(0,1,0),east:new T.Vector3(1,0,0),north:new T.Vector3(0,0,1)};
 const k=sa/d,dk=(ca*d/R-sa)/(d*d*d);
 const up=new T.Vector3(x*k,ca,z*k);
 const east=new T.Vector3(k+x*x*dk,-sa*x/(R*d),x*z*dk).normalize();
 const north=new T.Vector3().crossVectors(east,up).normalize();
 return {up,east,north};
}
export function tangent78(x,z,dx,dz,up){
 const f=globePoint78(x+dx*.005,0,z+dz*.005).sub(globePoint78(x,0,z));
 return f.addScaledVector(up,-f.dot(up)).normalize();
}
export function bendGeometry78(g){
 const p=g.attributes.position,v=new T.Vector3();
 if(!g.attributes.normal)g.computeVertexNormals();
 const n=g.attributes.normal,normal=new T.Vector3();
 // Transform the pre-existing normals along the local tangent frame.
 // Adjacent tiles have identical radial normals, avoiding patchy road shading.
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=globeFrame78(x,z);
  normal.copy(f.east).multiplyScalar(n.getX(i)).addScaledVector(f.up,n.getY(i)).addScaledVector(f.north,n.getZ(i)).normalize();
  globePoint78(x,y,z,v);p.setXYZ(i,v.x,v.y,v.z);n.setXYZ(i,normal.x,normal.y,normal.z);
 }
 p.needsUpdate=true;n.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere();return g;
}
export function worldBox78(b){
 const box=new T.Box3();box.makeEmpty();
 for(const x of [b.x-b.w/2-.12,b.x,b.x+b.w/2+.12])for(const z of [b.z-b.d/2-.12,b.z,b.z+b.d/2+.12])for(const y of [0,b.h+.64])box.expandByPoint(globePoint78(x,y,z));
 return box;
}
export function planetBase78(scene){
 const geo=new T.SphereGeometry(R-.16,80,52);
 const p=geo.attributes.position,colors=[],green=new T.Color('#a8c991'),sea=new T.Color('#80b9bd'),sand=new T.Color('#dbc79d');
 for(let i=0;i<p.count;i++){
  const y=p.getY(i)/(R-.16),a=Math.acos(T.MathUtils.clamp(y,-1,1)),k=.06*Math.sin(p.getX(i)*.85)*Math.cos(p.getZ(i)*.7);
  const c= a<1.94+k?green:a<2.04+k?sand:sea;
  colors.push(c.r,c.g,c.b);
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));
 mesh.position.y=-R;mesh.name='Thai island planet';scene.add(mesh);return mesh;
}
