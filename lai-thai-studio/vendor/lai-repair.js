(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory(require('./clipper-6.4.2.js'));
 else root.LaiRepair=factory(root.ClipperLib);
})(typeof globalThis!=='undefined'?globalThis:this,function(C){
 const S=1000;
 const xy=p=>p.map(([x,y])=>({X:Math.round(x*S),Y:Math.round(y*S)}));
 const from=p=>p.map(({X,Y})=>[X/S,Y/S]);
 const area=(p)=>Math.abs(C.Clipper.Area(xy(p)))/(S*S);
 const bbox=r=>{let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;for(const {X,Y} of r){x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}return [x0,y0,x1,y1]};
 function hierarchy(rings,scale=S){
  const r=rings.filter(x=>x.length>=3&&Math.abs(C.Clipper.Area(x))>.025*scale*scale).map(p=>({p,area:Math.abs(C.Clipper.Area(p)),b:bbox(p),par:-1,depth:0})).sort((a,b)=>b.area-a.area);
  for(let i=0;i<r.length;i++){const a=r[i];for(let j=i-1;j>=0;j--){const b=r[j];if(a.b[0]<b.b[0]||a.b[1]<b.b[1]||a.b[2]>b.b[2]||a.b[3]>b.b[3])continue;
   let inside=false,bad=false;
   for(const p of a.p){const k=C.Clipper.PointInPolygon(p,b.p);if(k===0){bad=true;break}if(k===1)inside=true}
   if(!bad&&inside){a.par=j;a.depth=b.depth+1;break}
  }}
  const out=[],outer=new Map(),cv=p=>p.map(({X,Y})=>[X/scale,Y/scale]);
  for(let i=0;i<r.length;i++){const a=r[i];if(a.depth%2===0){const p={o:cv(a.p),h:[]};out.push(p);outer.set(i,p)}
   else{const o=outer.get(a.par);if(o)o.h.push(cv(a.p))}
  }
  return out;
 }
 function toPaths(shapes){const paths=[];for(const p of shapes){const o=xy(p.o);if(!C.Clipper.Orientation(o))o.reverse();paths.push(o);for(const h of p.h||[]){const v=xy(h);if(C.Clipper.Orientation(v))v.reverse();paths.push(v)}}return paths}
 function clip(paths,rect){const c=new C.Clipper();c.StrictlySimple=true;c.AddPaths(paths,C.PolyType.ptSubject,true);if(rect)c.AddPath(rect,C.PolyType.ptClip,true);const t=new C.PolyTree();c.Execute(rect?C.ClipType.ctIntersection:C.ClipType.ctUnion,t,C.PolyFillType.pftNonZero,C.PolyFillType.pftNonZero);return C.Clipper.PolyTreeToPaths(t)}
 function symmetry(shapes,side,axis=500){
  if(side!=='left'&&side!=='right')return shapes;
  const X=Math.round(axis*S),B=100000000,L=side==='left'?-B:X,R=side==='left'?X:B;
  const half=clip(toPaths(shapes),[{X:L,Y:-B},{X:R,Y:-B},{X:R,Y:B},{X:L,Y:B}]);
  if(!half.length)return shapes;
  const mirrored=half.map(p=>p.map(v=>({X:2*X-v.X,Y:v.Y})).reverse());
  const final=hierarchy(clip([...half,...mirrored]));if(!final.length)return shapes;
  return final.map(p=>({o:p.o.map(([x,y])=>[x-axis+500,y]),h:p.h.map(h=>h.map(([x,y])=>[x-axis+500,y]))}));
 }
 // Only truly isolated specks are candidates. Tiny enclosed/adjacent decoration is retained.
 function strayIndices(shapes,threshold=5){
  const info=shapes.map((p,i)=>({i,a:Math.max(0,area(p.o)-(p.h||[]).reduce((n,h)=>n+area(h),0)),b:bbox(xy(p.o)).map(v=>v/S)}));
  const gap=(a,b)=>Math.hypot(Math.max(0,a[0]-b[2],b[0]-a[2]),Math.max(0,a[1]-b[3],b[1]-a[3]));
  return info.filter(p=>p.a<threshold&&info.every(q=>q.i===p.i||gap(p.b,q.b)>4)).map(p=>p.i);
 }
 return {symmetry,hierarchy,strayIndices,area};
});
