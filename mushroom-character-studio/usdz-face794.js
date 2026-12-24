import * as T from 'three';

// Capture the original mesh's real position morphs in the same bind-space
// geometry basis as the skeletal exporter, not a flattened expression.
export function captureFace794(obj,g){
 const influences=obj.morphTargetInfluences,attrs=obj.geometry.morphAttributes.position;
 if(!influences?.length||!attrs?.length)return;
 const old=influences.slice(),base=g.attributes.position,p=new T.Vector3();
 const names=Object.fromEntries(Object.entries(obj.morphTargetDictionary||{}).map(([name,i])=>[i,name]));
 try{
  influences.fill(0);
  g.morphAttributes.position=attrs.map((a,j)=>{
   influences[j]=1;
   const delta=new Float32Array(base.count*3);
   for(let i=0;i<base.count;i++){
    obj.getVertexPosition(i,p).applyMatrix4(obj.matrixWorld);
    delta[i*3]=p.x-base.getX(i);delta[i*3+1]=p.y-base.getY(i);delta[i*3+2]=p.z-base.getZ(i);
   }
   influences[j]=0;
   const d=new T.BufferAttribute(delta,3);d.name=names[j]||a.name||('Target_'+j);return d;
  });
  g.morphTargetsRelative=true;
 }finally{for(let i=0;i<old.length;i++)influences[i]=old[i]}
}

const n=v=>{if(!Number.isFinite(v))throw Error('Invalid facial animation value');return String(Math.round(v*1e6)/1e6)};
const quote=JSON.stringify;
const list=a=>'['+a.join(', ')+']';
const safe=s=>s.replace(/[^a-zA-Z0-9_]/g,'_');
export function prepareFace794(root,anim,face){
 const channels=[],bindings=new Map();
 for(const [mi,m] of root.children.entries()){
  const targets=m.geometry.morphAttributes.position;
  if(!targets?.length||!m.userData.sourceFace794)continue;
  const names=[],rels=[],defs=[];
  const sourceNames=Object.fromEntries(Object.entries(m.userData.sourceFace794.morphTargetDictionary||{}).map(([name,i])=>[i,name]));
  for(const [j,a] of targets.entries()){
   const id='Face_'+mi+'_'+safe(m.name)+'_'+safe(sourceNames[j]||a.name||'Target')+'_'+j;
   const indices=[],offsets=[];
   for(let i=0;i<a.count;i++){
    const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
    if(Math.abs(x)+Math.abs(y)+Math.abs(z)<1e-6)continue;
    indices.push(i);offsets.push('('+[x,y,z].map(n).join(', ')+')');
   }
   // A zero target is identical to the basis, so it has no deformation.
   if(!indices.length)continue;
   channels.push({id,obj:m.userData.sourceFace794,j});names.push(quote(id));rels.push('<'+id+'>');
   defs.push('def BlendShape "'+id+'" {\n uniform int[] pointIndices = '+list(indices)+'\n uniform vector3f[] offsets = '+list(offsets)+'\n}');
  }
  if(names.length)bindings.set(m.geometry.id,{
    props:'uniform token[] skel:blendShapes = '+list(names)+'\n rel skel:blendShapeTargets = '+list(rels)+'\n',
    defs:defs.join('\n')
  });
 }
 if(!channels.length)return {properties:'',bindings};
 // Independent 30 Hz face samples prevent a low-rate long body clip
 // (8 Hz skeletal keys) from skipping a quick blink. Time codes may be fractional.
 const duration=anim.duration,count=Math.max(1,Math.ceil(duration*30)),samples=[];
 for(let frame=0;frame<=count;frame++){
  const t=frame/count*duration;face(t,duration);
  samples.push(n(frame/count*anim.frames)+': '+list(channels.map(c=>n(c.obj.morphTargetInfluences[c.j]||0))));
 }
 face(0,duration);
 return {bindings,properties:'uniform token[] blendShapes = '+list(channels.map(c=>quote(c.id)))+'\n float[] blendShapeWeights.timeSamples = {\n '+samples.join(',\n ')+'\n }\n'};
}

// Attach the native UsdSkel BlendShape definitions as children of the
// referenced Mesh prim. Relative relationship targets survive composition.
export function bindFace794(layer,binding){
 if(!binding)return layer;
 const needle='def Mesh "Geometry" (prepend apiSchemas = ["SkelBindingAPI"])';
 const start=layer.indexOf(needle);
 if(start<0)throw Error('USD face mesh binding missing');
 const opening=layer.indexOf('{',start);
 const closing=layer.lastIndexOf('}');
 const meshClose=layer.lastIndexOf('}',closing-1);
 if(meshClose<=opening)throw Error('USD face mesh structure malformed');
 return layer.slice(0,opening+1)+'\n '+binding.props+layer.slice(opening+1,meshClose)+'\n '+binding.defs+'\n '+layer.slice(meshClose);
}
