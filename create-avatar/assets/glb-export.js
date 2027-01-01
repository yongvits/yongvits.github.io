/* Original Mushroom Studio GLB exporter. Exports exact GNM mesh, UV, normals and
   optional 88-joint skinning (five influences per vertex),
   16 signed expression channels and 4 paired eye-expression channels as glTF morph targets. */
(function(root){
'use strict';
function decode(str,T){const b=atob(str),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new T(a.buffer)}
function makeGLB(solver, identity, expression, rotations, translation, rigged, settings){
 const raw=solver.raw, skinRemap=decode(raw.skinUvRemap,Uint16Array),innerRemap=decode(raw.innerRemap,Uint16Array);
 const skinTri=decode(raw.skinUvTriangles,Uint16Array),innerTri=decode(raw.innerTriangles,Uint16Array);
 // Keep the selected body and skeletal proportions in the bind geometry.
 // Expressions are applied as real morph weights instead of baking them into the base.
 const rr=rigged?null:rotations,tt=rigged?null:translation,neutralExpr=new Float32Array(solver.numExpression);
 const verts=solver.evaluate(identity,neutralExpr,rr,tt).slice();
 const norms=solver.computeNormals().slice(),bind=Array.from(solver.jBind);
 const morphs=[];
 function deltaFrom(v){const d=new Float32Array(verts.length);for(let i=0;i<d.length;i++)d[i]=v[i]-verts[i];return d}
 // Positive and negative keys make the entire signed -3..+3 expression range
 // available in Blender/Nomad via ordinary 0..1 shape-key sliders.
 // Move the shared same-sign left/right expression portion into the paired eye keys,
 // leaving asymmetric residuals on the original separate keys.
 const residual=Float32Array.from(expression||new Float32Array(solver.numExpression)),common=new Float32Array(4);
 for(let k=0;k<4;k++){
   const l=residual[k],r=residual[k+4];
   if(l*r>0)common[k]=Math.sign(l)*Math.min(Math.abs(l),Math.abs(r));
   residual[k]-=common[k];residual[k+4]-=common[k];
 }
 for(let k=0;k<solver.numExpression;k++){
   const ex=new Float32Array(solver.numExpression);ex[k]=3;
   const positive=deltaFrom(solver.evaluate(identity,ex,rr,tt));
   const negative=Float32Array.from(positive,d=>-d);
   const name='Expr_'+raw.expressionLabels[k];
   morphs.push({name:name+'_Positive',delta:positive,weight:Math.max(0,residual[k]||0)/3},
               {name:name+'_Negative',delta:negative,weight:Math.max(0,-(residual[k]||0))/3});
 }
 // Additional Both Eyes targets use precisely the sum of the same L/R GNM modes.
 // Face identity changes are baked into the base and not exported as morph targets.
 // The default combined weights preserve the original mirrored expression exactly.
 for(let k=0;k<4;k++){
   const ex=new Float32Array(solver.numExpression);ex[k]=3;ex[k+4]=3;
   const positive=deltaFrom(solver.evaluate(identity,ex,rr,tt));
   const negative=Float32Array.from(positive,d=>-d);
   const name='Expr_Both_Eyes_'+String(k+1).padStart(2,'0');
   morphs.push({name:name+'_Positive',delta:positive,weight:Math.max(0,common[k])/3},
               {name:name+'_Negative',delta:negative,weight:Math.max(0,-common[k])/3});
 }
 // Restore live solver after evaluation; its scratch buffers are shared by the editor.
 solver.evaluate(identity,expression,rr,tt);solver.computeNormals();
 const g={asset:{version:'2.0',generator:'Mushroom GNM Base Editor / Google GNM v4',copyright:'Google GNM (Apache-2.0); Mushroom Studio editor'},scene:0,scenes:[{nodes:[0]}],nodes:[{name:'Mushroom_GNM',children:[1],extras:{GNM:settings}}],meshes:[],materials:[{name:'Avatar_Vertex_Colors',doubleSided:true,pbrMetallicRoughness:{baseColorFactor:[1,1,1,1],metallicFactor:0,roughnessFactor:.75}}],buffers:[{byteLength:0}],bufferViews:[],accessors:[]};
 let pieces=[],offset=0;
 function view(a,target){const byteOffset=offset,b=new Uint8Array(a.buffer,a.byteOffset,a.byteLength),padded=(b.length+3)&~3;const out=new Uint8Array(padded);out.set(b);pieces.push(out);offset+=padded;
 return g.bufferViews.push({buffer:0,byteOffset,byteLength:b.length,...(target?{target}:{})})-1;}
 function acc(a,type,ct,target,range){const vi=view(a,target);
 const n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[type], desc={bufferView:vi,componentType:ct,count:a.length/n,type};
 if(range){let min=Array(n).fill(Infinity),max=Array(n).fill(-Infinity);for(let i=0;i<a.length;i++){const k=i%n;min[k]=Math.min(min[k],a[i]);max[k]=Math.max(max[k],a[i])}desc.min=min;desc.max=max}
 return g.accessors.push(desc)-1;
 }
 function remap(a,map,n){let q=new Float32Array(map.length*n);for(let i=0;i<map.length;i++)for(let k=0;k<n;k++)q[i*n+k]=a[map[i]*n+k];return q}
 // Sparse glTF accessors are used only for very local morphs. This keeps
 // download size small while retaining every actual nonzero vertex delta.
 const zeroAccessors=new Map();
 function morphAcc(d,map){
   const a=remap(d,map,3),ids=[],values=[],min=[0,0,0],max=[0,0,0];
   for(let i=0;i<map.length;i++){
     const p=i*3,x=a[p],y=a[p+1],z=a[p+2];
     if(x===0&&y===0&&z===0)continue;
     ids.push(i);values.push(x,y,z);
     for(let k=0;k<3;k++){min[k]=Math.min(min[k],a[p+k]);max[k]=Math.max(max[k],a[p+k])}
   }
   if(ids.length===0){if(!zeroAccessors.has(map.length))zeroAccessors.set(map.length,acc(a,'VEC3',5126,34962,true));return zeroAccessors.get(map.length)}
   if(ids.length>map.length*.66)return acc(a,'VEC3',5126,34962,true);
   // Sparse indices sorted ascending, aligned views, implicit zero base.
   const vi=view(Uint16Array.from(ids)),vv=view(Float32Array.from(values));
   return g.accessors.push({componentType:5126,count:map.length,type:'VEC3',min,max,sparse:{count:ids.length,indices:{bufferView:vi,componentType:5123},values:{bufferView:vv}}})-1;
 }
 const colors=decode(raw.innerRegion,Uint8Array),RGB=[[215,215,215],[242,242,240],[64,102,138],[18,20,24],[238,234,224],[204,126,134],[192,108,118],[74,38,42]];
 const srgb=c=>{c/=255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4};
 // One mesh AND one primitive prevent importers such as Nomad from
 // splitting the eyes or teeth into separate objects by material.
 // Keep disconnected anatomical islands, vertex colors and all skin weights.
 const map=new Uint16Array(skinRemap.length+innerRemap.length);map.set(skinRemap);map.set(innerRemap,skinRemap.length);
 const tri=new Uint16Array(skinTri.length+innerTri.length);tri.set(skinTri);
 for(let i=0;i<innerTri.length;i++)tri[skinTri.length+i]=innerTri[i]+skinRemap.length;
 const vertexColor=new Float32Array(map.length*3);
 for(let i=0;i<skinRemap.length;i++)vertexColor.set([.56,.58,.60],i*3);
 for(let i=0;i<innerRemap.length;i++)vertexColor.set((RGB[colors[i]]||RGB[0]).map(srgb),(skinRemap.length+i)*3);
 const uvTop=new Float32Array(map.length*2),tex=decode(raw.skinUvCoords,Float32Array);uvTop.set(tex);
 for(let i=1;i<tex.length;i+=2)uvTop[i]=1-uvTop[i]; // preserve body UVs; oral anatomy is vertex colored
 function mesh(name,map,tri){
  let attr={POSITION:acc(remap(verts,map,3),'VEC3',5126,34962,true),NORMAL:acc(remap(norms,map,3),'VEC3',5126,34962),
            TEXCOORD_0:acc(uvTop,'VEC2',5126,34962),COLOR_0:acc(vertexColor,'VEC3',5126,34962)};
  const primitive={attributes:attr,indices:acc(tri,'SCALAR',5123,34963),material:0,mode:4};
  let m={name,primitives:[primitive]};
  if(rigged){
    const j0=new Uint8Array(map.length*4),w0=new Float32Array(map.length*4),j1=new Uint8Array(map.length*4),w1=new Float32Array(map.length*4);
    for(let i=0;i<map.length;i++){let p=map[i]*5,sum=0;for(let k=0;k<5;k++)sum+=solver.sparseW[p+k];if(!sum){w0[i*4]=1;continue}for(let k=0;k<4;k++){j0[i*4+k]=solver.sparseJ[p+k];w0[i*4+k]=solver.sparseW[p+k]/sum}j1[i*4]=solver.sparseJ[p+4];w1[i*4]=solver.sparseW[p+4]/sum}
    Object.assign(attr,{JOINTS_0:acc(j0,'VEC4',5121,34962),WEIGHTS_0:acc(w0,'VEC4',5126,34962),JOINTS_1:acc(j1,'VEC4',5121,34962),WEIGHTS_1:acc(w1,'VEC4',5126,34962)});
  }
  primitive.targets=morphs.map(morph=>({POSITION:morphAcc(morph.delta,map)}));
  m.weights=morphs.map(morph=>morph.weight);
  m.extras={targetNames:morphs.map(morph=>morph.name)};
  // All anatomical vertices share one set of expression keys.
  const n=g.meshes.push(m)-1;g.nodes.push({name,mesh:n,...(rigged?{skin:0}:{})});
 }
 mesh('Avatar_Combined',map,tri);
 if(rigged){
  // For portable rigging, all 88 bind transforms are translations; twist
  // helpers are attached to the corresponding control bone at its origin.
  // GNM-specific procedural twist drivers are preserved as metadata, not executed by ordinary GLB players.
  let nodes=g.nodes,joints=[],ibm=new Float32Array(88*16);
  for(let d=0;d<88;d++){
    let c=solver.rigCtrlIdx[d],p=d<64?solver.jointParents[c]:c, q=bind.slice(c*3,c*3+3),parent=p<0?null:bind.slice(p*3,p*3+3);
    let name=d<64?solver.jointNames[c]:solver.jointNames[c]+'_twist_'+(Math.round(solver.rigTwistFrac[d]*4));
    let n=nodes.push({name,translation:parent?q.map((v,i)=>v-parent[i]):q,children:[],extras:d>=64?{driver:solver.jointNames[solver.rigTwistDrv[d]],fraction:solver.rigTwistFrac[d]}:undefined})-1;
    joints.push(n);const off=d*16;ibm[off]=ibm[off+5]=ibm[off+10]=ibm[off+15]=1;ibm[off+12]=-q[0];ibm[off+13]=-q[1];ibm[off+14]=-q[2];
    if(p<0)nodes[0].children.push(n);else nodes[joints[p]].children.push(n);
  }
  for(let i=2;i<nodes.length;i++)if(!nodes[i].children.length)delete nodes[i].children;
  g.skins=[{name:'GNM_88_joint_skin',skeleton:joints[0],joints,inverseBindMatrices:acc(ibm,'MAT4',5126)}];
 }
 g.buffers[0].byteLength=offset;
 const jb=new TextEncoder().encode(JSON.stringify(g)),jn=(jb.length+3)&~3,bytes=new Uint8Array(12+8+jn+8+offset),v=new DataView(bytes.buffer);
 v.setUint32(0,0x46546c67,true);v.setUint32(4,2,true);v.setUint32(8,bytes.length,true);v.setUint32(12,jn,true);v.setUint32(16,0x4e4f534a,true);bytes.fill(32,20,20+jn);bytes.set(jb,20);v.setUint32(20+jn,offset,true);v.setUint32(24+jn,0x004e4942,true);
 let pos=28+jn;for(const b of pieces){bytes.set(b,pos);pos+=b.length}
 return bytes;
}
root.MushroomGLB={makeGLB};
})(window);
