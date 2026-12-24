import * as T from 'three';
// Human ears remain rigid children of the head; the jewelry anchor follows the lobe.
export const earProfiles79={
 classic:{label:'Classic',rx:.151,ry:.205,rz:.125},
 round:{label:'Round',rx:.194,ry:.195,rz:.115,waist:.06},
 oval:{label:'Tall oval',rx:.139,ry:.278,rz:.114,waist:.04},
 wide:{label:'Wide',rx:.236,ry:.194,rz:.115,waist:.09},
 button:{label:'Button',rx:.115,ry:.143,rz:.108,waist:.06},
 lobe:{label:'Soft lobe',rx:.165,ry:.245,rz:.115,waist:-.26,bend:-.035},
 tapered:{label:'Tapered',rx:.165,ry:.247,rz:.101,waist:.28,bend:.044},
 elf:{label:'Elf',rx:.20,ry:.291,rz:.088,waist:.12,tip:.20},
 droop:{label:'Droop',rx:.185,ry:.259,rz:.102,waist:-.22,drop:.105}
};
export const earNames79=Object.fromEntries(Object.entries(earProfiles79).map(([id,v])=>[id,v.label]));
export const earKeys79=['earSize79','earWidth79','earLength79','earThickness79','earSpread79','earHeight79','earForward79','earTilt79'];
export const earDefaults79={earShape79:'classic',...Object.fromEntries(earKeys79.map(k=>[k,50]))};
const v79=(state,key)=>T.MathUtils.clamp(Number.isFinite(state[key])?state[key]:50,0,100);
const signed=(s,k)=>(v79(s,k)-50)/50;
export const earView79=Math.PI/3;
export function earDisplay79(key,v){
 const d=(v-50)/50;
 if(key==='earThickness79')return Math.round((1+d*.65)*100)+'%';
 if(['earSize79','earWidth79','earLength79'].includes(key))return Math.round((1+d*.35)*100)+'%';
 if(key==='earTilt79')return (d*32).toFixed(0)+'°';
 return (v-50>0?'+':'')+(v-50);
}
export function earTransform79(state,side,widthAt){
 const profile=earProfiles79[state.earShape79]||earProfiles79.classic;
 const origin=new T.Vector3(side*.775,1.37,-.03);
 const customized=profile!==earProfiles79.classic||earKeys79.some(k=>v79(state,k)!==50);
 if(!customized)return {matrix:new T.Matrix4(),profile,customized,anchor:new T.Vector3(side*.831,1.237,.067)};
 const size=1+signed(state,'earSize79')*.35;
 const sx=size*(1+signed(state,'earWidth79')*.35),sy=size*(1+signed(state,'earLength79')*.35),sz=size*(1+signed(state,'earThickness79')*.65);
 const y=origin.y+signed(state,'earHeight79')*.22,z=origin.z+signed(state,'earForward79')*.125;
 const spread=signed(state,'earSpread79');
 const headWidth=widthAt(y,z),width=profile.rx*sx;
 const x=side*(headWidth-.015+Math.min(.055*spread,width*.40));
 const q=new T.Quaternion().setFromEuler(new T.Euler(0,side*spread*.24,-side*signed(state,'earTilt79')*32*Math.PI/180,'YXZ'));
 const matrix=new T.Matrix4().compose(new T.Vector3(x,y,z),q,new T.Vector3(sx,sy,sz)).multiply(new T.Matrix4().makeTranslation(-origin.x,-origin.y,-origin.z));
 const classic=profile===earProfiles79.classic;
 const anchor=classic?new T.Vector3(side*.831,1.237,.067):new T.Vector3(side*(profile.rx*.30+(profile.drop||0)*.58),-profile.ry*.67,profile.rz*.67).applyEuler(new T.Euler(0,side*.46,-side*.13,'YXZ')).add(origin);
 return {matrix,profile,customized,anchor:anchor.applyMatrix4(matrix)};
}
export function sculptEar79(profile,side,skin){
 const g=new T.SphereGeometry(1,32,24),p=g.attributes.position,colors=[];
 const base=new T.Color(skin),recess=base.clone().lerp(new T.Color('#92554c'),.66);
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=side*x;
  const top=Math.max(0,y),bottom=Math.max(0,-y);
  const offset=(profile.bend||0)*y+(profile.tip||0)*Math.pow(top,2.2)+(profile.drop||0)*Math.pow(bottom,2);
  const width=Math.max(.52,1+(profile.waist||0)*y);
  // A recessed concha is sculpted into the front hemisphere, leaving the outer rim smooth.
  const bowl=Math.exp(-((u-.16)**2/.19+(y-.04)**2/.24))*T.MathUtils.smoothstep(z,.12,.72);
  p.setXYZ(i,x*profile.rx*width+side*offset,y*profile.ry,z*profile.rz-profile.rz*.48*bowl);
  const c=base.clone().lerp(recess,bowl*.90);colors.push(c.r,c.g,c.b);
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
 const m=new T.Mesh(g,new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.74,side:T.DoubleSide}));
 m.name='Ear';m.position.set(side*.775,1.37,-.03);m.rotation.set(0,side*.46,-side*.13,'YXZ');
 return m;
}
// Bake the exact affine transform without decomposing non-uniform scale into a sheared rotation.
export function adjustEarMesh79(mesh,matrix){
 mesh.updateMatrix();mesh.geometry.applyMatrix4(matrix.clone().multiply(mesh.matrix));mesh.position.set(0,0,0);mesh.quaternion.identity();mesh.scale.set(1,1,1);mesh.updateMatrix();
}
