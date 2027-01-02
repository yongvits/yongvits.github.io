/* Viewport-only triangle overlay. MeshMatcapMaterial has no wireframe
 * implementation in the shipped r128 build, so use a separate BasicMaterial
 * wire pass on the SAME indexed geometry. No extra triangle buffers exported. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.LaiWire=factory()})(typeof globalThis!=='undefined'?globalThis:this,()=>{
 function sync(T,root,enabled,mode='matcap',software=false){
  const meshes=[],old=[];
  root.traverse(o=>{if(o.userData?.wireOverlay)old.push(o);else if(o.isMesh&&o.geometry?.attributes.position)meshes.push(o)});
  const disposed=new Set();
  for(const o of old){o.parent?.remove(o);if(!disposed.has(o.material)){o.material.dispose();disposed.add(o.material)}}
  for(const m of meshes){
   for(const mat of Array.isArray(m.material)?m.material:[m.material]){
    if(!mat)continue;
    // Offset the solid surface back slightly; visible front edges win the
    // depth test while occluded rear edges remain hidden.
    mat.polygonOffset=!!enabled&&!software;
    mat.polygonOffsetFactor=1;mat.polygonOffsetUnits=1;
   }
  }
  if(!enabled||software)return {surfaces:meshes.length,overlays:0};
  const dark=new T.MeshBasicMaterial({color:0x192027,wireframe:true,depthTest:true,depthWrite:false,transparent:true,opacity:.70,toneMapped:false,fog:false});
  const light=new T.MeshBasicMaterial({color:0xe5e9ee,wireframe:true,depthTest:true,depthWrite:false,transparent:true,opacity:.58,toneMapped:false,fog:false});
  let usedDark=false,usedLight=false;
  for(const m of meshes){
   const c=(Array.isArray(m.material)?m.material[0]:m.material)?.color;
   const luminance=c?(.2126*c.r+.7152*c.g+.0722*c.b):1;
   const useLight=mode!=='matcap'&&luminance<.14;
   const overlay=new T.Mesh(m.geometry,useLight?light:dark);
   usedLight||=useLight;usedDark||=!useLight;
   overlay.name='ViewportWireframe';overlay.userData.wireOverlay=true;
   overlay.renderOrder=10;overlay.castShadow=false;overlay.receiveShadow=false;overlay.frustumCulled=m.frustumCulled;
   m.add(overlay);
  }
  if(!usedDark)dark.dispose();if(!usedLight)light.dispose();
  return {surfaces:meshes.length,overlays:meshes.length};
 }
 return {sync};
});
