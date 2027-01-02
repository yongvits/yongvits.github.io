/* A single framing and palette for every library preview. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.LaiPreview=factory()})(typeof globalThis!=='undefined'?globalThis:this,()=>{
 const W=320,H=216,PAD=20;
 function svg(shapes){
  let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
  for(const s of shapes)for(const p of s.o||[]){minX=Math.min(minX,p[0]);maxX=Math.max(maxX,p[0]);minY=Math.min(minY,p[1]);maxY=Math.max(maxY,p[1])}
  if(!Number.isFinite(minX))return '';
  const k=Math.min((W-2*PAD)/Math.max(maxX-minX,1e-8),(H-2*PAD)/Math.max(maxY-minY,1e-8));
  const cx=(minX+maxX)/2,cy=(minY+maxY)/2;
  const xy=p=>((p[0]-cx)*k+W/2).toFixed(2)+','+((p[1]-cy)*k+H/2).toFixed(2);
  const d=r=>'M'+r.map(xy).join('L')+'Z';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'"><rect width="'+W+'" height="'+H+'" fill="#18140e"/><g fill="#dcb967" fill-rule="evenodd">'+shapes.filter(s=>s.o?.length>=3).map(s=>'<path'+(s.fill?' fill="'+s.fill+'"':'')+' d="'+[s.o,...(s.h||[])].map(d).join(' ')+'"/>').join('')+'</g></svg>';
 }
 return {svg,url:shapes=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg(shapes))};
});
