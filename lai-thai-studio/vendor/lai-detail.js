/* Conforming long-edge refinement. No displacement or smoothing of the outline;
 * added vertices lie exactly on existing triangles, and normals are interpolated. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.LaiDetail=factory()})(typeof globalThis!=='undefined'?globalThis:this,()=>{
 const triCount=g=>g.index?g.index.count/3:g.attributes.position.count/3;
 const indexAt=(g,i)=>g.index?g.index.getX(i):i;
 function edgeLength(p,a,b){const i=a*3,j=b*3;return (p[i]-p[j])**2+(p[i+1]-p[j+1])**2+(p[i+2]-p[j+2])**2}
 function refine(T,g,threshold){
  const original=g.attributes.position,count=original.count,p=original.array,attrs={};
  for(const key of ['position','normal','uv','color']){const value=g.attributes[key];if(value&&!value.isInterleavedBufferAttribute)attrs[key]={data:Array.from(value.array),size:value.itemSize,normalized:value.normalized}}
  const indices=[],midpoints=new Map();
  let next=count,added=0;
  function midpoint(a,b){
   const key=a<b?a*count+b:b*count+a;
   if(midpoints.has(key))return midpoints.get(key);
   const m=next++;midpoints.set(key,m);
   for(const [name,{data,size}] of Object.entries(attrs)){
    const v=[];for(let j=0;j<size;j++)v.push((data[a*size+j]+data[b*size+j])*.5);
    if(name==='normal'){const l=Math.hypot(...v);if(l>1e-10)for(let j=0;j<v.length;j++)v[j]/=l;else for(let j=0;j<v.length;j++)v[j]=data[a*size+j]}
    data.push(...v);
   }return m;
  }
  function f(a,b,c){indices.push(a,b,c)}
  for(let i=0;i<triCount(g)*3;i+=3){
   const a=indexAt(g,i),b=indexAt(g,i+1),c=indexAt(g,i+2);
   const mask=(edgeLength(p,a,b)>threshold?1:0)|(edgeLength(p,b,c)>threshold?2:0)|(edgeLength(p,c,a)>threshold?4:0);
   if(!mask){f(a,b,c);continue}
   const ab=mask&1?midpoint(a,b):-1,bc=mask&2?midpoint(b,c):-1,ca=mask&4?midpoint(c,a):-1;
   switch(mask){
    case 1:f(a,ab,c);f(ab,b,c);added++;break;
    case 2:f(b,bc,a);f(bc,c,a);added++;break;
    case 4:f(c,ca,b);f(ca,a,b);added++;break;
    case 3:f(a,ab,c);f(ab,bc,c);f(ab,b,bc);added+=2;break;
    case 6:f(b,bc,a);f(bc,ca,a);f(bc,c,ca);added+=2;break;
    case 5:f(c,ca,b);f(ca,ab,b);f(ca,a,ab);added+=2;break;
    case 7:f(a,ab,ca);f(ab,b,bc);f(ca,bc,c);f(ab,bc,ca);added+=3;break;
   }
  }
  if(!added)return null;
  const result=new T.BufferGeometry();
  for(const [name,a] of Object.entries(attrs))result.setAttribute(name,new T.Float32BufferAttribute(a.data,a.size,a.normalized));
  result.setIndex(indices);result.computeBoundingBox();result.computeBoundingSphere();result.userData={...g.userData,faceRefined:true};return result;
 }
 function apply(T,root,level=1,maxTriangles=600000){
  const meshes=[];root.traverse(o=>{if(o.isMesh&&o.geometry?.attributes.position)meshes.push(o)});
  const initial=meshes.reduce((n,m)=>n+triCount(m.geometry),0),target=Math.min(maxTriangles,initial*2**Math.max(0,Math.min(3,level-1)));
  let current=initial;
  for(let iter=0;iter<5&&current<target;iter++){
   let remaining=target-current;if(remaining<Math.max(6,current*.005))break;
   const totalEdges=current*3;let threshold=0;
   if(remaining<totalEdges){
    const lengths=new Float64Array(totalEdges);let k=0;
    for(const m of meshes){const g=m.geometry,p=g.attributes.position.array;for(let i=0;i<triCount(g)*3;i+=3){const a=indexAt(g,i),b=indexAt(g,i+1),c=indexAt(g,i+2);lengths[k++]=edgeLength(p,a,b);lengths[k++]=edgeLength(p,b,c);lengths[k++]=edgeLength(p,c,a)}}
    lengths.sort();threshold=lengths[Math.max(0,totalEdges-remaining-1)];
   }
   let after=0;
   for(const m of meshes){const old=m.geometry,newGeo=refine(T,old,threshold);if(newGeo){m.geometry=newGeo;old.dispose()}after+=triCount(m.geometry)}
   if(after<=current)break;current=after;
  }
  return {initial,current,target,limited:initial>maxTriangles||target<initial*2**Math.max(0,Math.min(3,level-1))};
 }
 return {apply,refine,triCount};
});
