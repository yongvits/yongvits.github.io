// A walkable city chart is bent around a real planet. y is height above the
// curved ground; x/z continue to drive the existing collision/rail simulation.
import * as T from 'three';
export const globeRadius78=13.2;
const R=globeRadius78;
export const globeCenter78=new T.Vector3(0,-R,0);
export function globeChart78(up){
 const planar=Math.hypot(up.x,up.z),d=R*Math.atan2(planar,up.y);
 if(planar<1e-10)return {x:0,z:up.y<0?Math.PI*R:0};
 return {x:d*up.x/planar,z:d*up.z/planar};
}
export function globeTerrain78(x,z){
 return -.16*T.MathUtils.smoothstep(Math.max(Math.abs(x),Math.abs(z)),17.65,18.85);
}
// Sparse park trees between the two continuous meridian promenades.
const polarPlace=(a,d,r)=>({x:Math.cos(a)*d,z:Math.sin(a)*d,r});
export const parkTrees78=[
 ...Array.from({length:12},(_,i)=>polarPlace((i+.5)*Math.PI/6,28.5+3*Math.sin(i*2.31),.28)),
 ...Array.from({length:8},(_,i)=>polarPlace((i+.5)*Math.PI/4,35.5+(i%2)*1.2,.28))
];
const beds78=Array.from({length:4},(_,i)=>polarPlace((i+.5)*Math.PI/2,38.1,.58));
const pavilion78=polarPlace(Math.PI*.24,33.4,1.05);
const parkNormals78=[...parkTrees78,...beds78,pavilion78].map(t=>({n:globeFrame78(t.x,t.z).up,r:t.r}));
export function parkBlocked78(x,z,pad=.28){
 const d=Math.hypot(x,z);if(d<24||d>40)return false;
 const a=d/R,k=Math.sin(a)/d,y=Math.cos(a);
 return parkNormals78.some(({n,r})=>n.x*x*k+n.y*y+n.z*z*k>Math.cos((r+pad)/R));
}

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
 const geo=new T.SphereGeometry(R-.16,144,96);
 const p=geo.attributes.position,colors=[],green=new T.Color('#92c17a'),light=new T.Color('#b8d994'),path=new T.Color('#e8d8a5'),plaza=new T.Color('#d8c5a0');
 const n=new T.Vector3(),c=new T.Color();
 for(let i=0;i<p.count;i++){
  n.fromBufferAttribute(p,i).normalize();
  const chart=globeChart78(n),outside=T.MathUtils.smoothstep(Math.max(Math.abs(chart.x),Math.abs(chart.z)),17.4,19.8);
  const patch=.5+.5*Math.sin(n.x*22+n.y*6)*Math.cos(n.z*17-n.y*5);
  c.copy(green).lerp(light,patch*.38);
  // The two broad bands connect the main avenues across the back and south pole.
  const promenade=1-T.MathUtils.smoothstep(Math.min(Math.abs(n.x),Math.abs(n.z))*R,.78,1.18);
  const south=Math.atan2(Math.hypot(n.x,n.z),-n.y)*R,ring=1-T.MathUtils.smoothstep(Math.abs(south-2.4),.35,.72);
  c.lerp(path,Math.max(promenade,ring)*outside);
  if(south<1.5)c.lerp(plaza,1-T.MathUtils.smoothstep(south,1.1,1.5));
  colors.push(c.r,c.g,c.b);
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const mesh=new T.Mesh(geo,new T.MeshToonMaterial({vertexColors:true}));
 mesh.position.y=-R;mesh.name='Thai island planet';scene.add(mesh);
 const trunkG=new T.CylinderGeometry(.095,.14,.95,7),crownG=new T.IcosahedronGeometry(.62,1),smallG=new T.IcosahedronGeometry(.43,0);
 const paint=color=>new T.MeshToonMaterial({color}),trunkM=paint('#906d51'),leafM=paint('#548a58'),lightM=paint('#82ad61'),q=new T.Quaternion();
 function gardenGroup(t,name){const g=new T.Group(),f=globeFrame78(t.x,t.z);g.name=name;g.position.copy(globePoint78(t.x,-.16,t.z));g.quaternion.copy(q.setFromUnitVectors(new T.Vector3(0,1,0),f.up));scene.add(g);return g;}
 function object(g,geo,mat,x,y,z){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m;}
 for(const [i,t] of parkTrees78.entries()){
  const g=gardenGroup(t,'Planet garden tree');
  const stem=new T.Mesh(trunkG,trunkM);stem.position.y=.47;g.add(stem);
  const crown=new T.Mesh(crownG,i%2?leafM:lightM);crown.position.y=1.16;crown.scale.set(1,1.08,1);g.add(crown);
  const bud=new T.Mesh(smallG,i%2?lightM:leafM);bud.position.set(.33,.93,.16);g.add(bud);
 }
 // Four little flower gardens surround the open south-pole plaza, separated
 // by the two paths. Their low walls and plants have matching collision radii.
 const bedGeo=new T.CylinderGeometry(.58,.58,.17,12),soilGeo=new T.CylinderGeometry(.49,.49,.025,12),flowerGeo=new T.IcosahedronGeometry(.13,0),bedM=paint('#e3c59b'),soilM=paint('#748f59'),blooms=['#e9ae66','#e69388','#f6e3a1'].map(paint);
 for(const [i,t] of beds78.entries()){
  const g=gardenGroup(t,'Flower garden');
  object(g,bedGeo,bedM,0,.085,0);object(g,soilGeo,soilM,0,.18,0);
  for(let j=0;j<7;j++){const a=j*Math.PI*2/7;object(g,flowerGeo,blooms[(i+j)%3],Math.sin(a)*.34,.32,Math.cos(a)*.34);}
 }
 // Small Thai-inspired pavilion on the opposite side of town.
 const g=gardenGroup(pavilion78,'Garden pavilion'),cream=paint('#f1dca7'),red=paint('#bd6d52'),gold=paint('#e9be68');
 object(g,new T.BoxGeometry(1.62,.15,1.62),cream,0,.075,0);
 const posts=new T.CylinderGeometry(.055,.075,1.25,7);
 for(const x of [-.62,.62])for(const z of [-.62,.62])object(g,posts,trunkM,x,.77,z);
 object(g,new T.BoxGeometry(1.75,.10,1.75),gold,0,1.44,0);
 const roof=new T.ConeGeometry(1.35,.78,4);roof.rotateY(Math.PI/4);object(g,roof,red,0,1.88,0);
 const topRoof=new T.ConeGeometry(.74,.48,4);topRoof.rotateY(Math.PI/4);object(g,topRoof,gold,0,2.20,0);
 object(g,new T.ConeGeometry(.09,.37,7),red,0,2.60,0);
 return mesh;
}
