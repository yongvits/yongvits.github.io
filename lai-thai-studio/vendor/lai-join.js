(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./clipper-6.4.2.js'),require('./lai-repair.js'));
  else root.LaiJoin=factory(root.ClipperLib,root.LaiRepair);
})(typeof globalThis!=='undefined'?globalThis:this,function(C,R){
  const S=100;
  const polygon=p=>p.map(([x,y])=>({X:Math.round(x*S),Y:Math.round(y*S)}));
  function oriented(p,outer){const q=polygon(p);if(C.Clipper.Orientation(q)!==outer)q.reverse();return q}
  function paths(shapes){const out=[];for(const x of shapes){if(x.o?.length>=3)out.push(oriented(x.o,true));for(const h of x.h||[])if(h.length>=3)out.push(oriented(h,false))}return out}
  function union(ps){const cl=new C.Clipper();cl.StrictlySimple=true;cl.AddPaths(ps,C.PolyType.ptSubject,true);const t=new C.PolyTree();cl.Execute(C.ClipType.ctUnion,t,C.PolyFillType.pftNonZero,C.PolyFillType.pftNonZero);return t}
  function flat(t){return C.Clipper.PolyTreeToPaths(t)}
  function output(t){const clean=C.Clipper.CleanPolygons(flat(t),S*.20);if(clean.length)t=union(clean);if(R)return R.hierarchy(flat(t),S);return C.JS.PolyTreeToExPolygons(t).map(p=>({o:p.outer.map(q=>[q.X/S,q.Y/S]),h:p.holes.map(h=>h.map(q=>[q.X/S,q.Y/S]))})).filter(p=>p.o.length>=3)}
  function offset(ps,d){if(!ps.length)return [];const o=new C.ClipperOffset(2,Math.max(2,S*.18));o.AddPaths(ps,C.JoinType.jtRound,C.EndType.etClosedPolygon);const result=new C.Paths();o.Execute(result,d*S);return result}
  function closeGaps(shapes,r=3){const initial=union(paths(shapes));if(!r)return output(initial);
    const expanded=offset(flat(initial),r),contracted=offset(flat(union(expanded)),-r);
    return contracted.length?output(union([...contracted,...flat(initial)])):output(initial);
  }
  function area(sh){return paths(sh).reduce((n,p)=>n+C.Clipper.Area(p),0)/(S*S)}
  function bounds(sh){let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;for(const p of sh)for(const [x,y] of p.o){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}return {x0,y0,x1,y1,w:x1-x0,h:y1-y0}}
  function bridgeAll(shapes,width=4){
    if(shapes.length<2)return shapes;
    const edges=shapes.map(p=>{const step=Math.max(1,Math.floor(p.o.length/30));return p.o.filter((v,i)=>i%step===0)});
    const n=edges.length,connected=new Set([0]),strips=[];
    const best=new Array(n).fill(null);
    function update(i){for(let j=0;j<n;j++){if(connected.has(j))continue;let pair=best[j];for(const a of edges[i])for(const b of edges[j]){const d=(a[0]-b[0])**2+(a[1]-b[1])**2;if(!pair||d<pair.d)pair={d,a,b,i,j}}best[j]=pair}}
    update(0);
    while(connected.size<n){
      let p=null;for(const q of best)if(q&&!connected.has(q.j)&&(!p||q.d<p.d))p=q;
      if(!p)break;
      const L=Math.hypot(p.b[0]-p.a[0],p.b[1]-p.a[1])||.001,dx=(p.b[0]-p.a[0])/L,dy=(p.b[1]-p.a[1])/L,r=width/2;
      const A=[p.a[0]-dx*r,p.a[1]-dy*r],B=[p.b[0]+dx*r,p.b[1]+dy*r];
      const o=[[A[0]-dy*r,A[1]+dx*r],[B[0]-dy*r,B[1]+dx*r],[B[0]+dy*r,B[1]-dx*r],[A[0]+dy*r,A[1]-dx*r]];
      strips.push({o,h:[]});connected.add(p.j);update(p.j);
    }
    return output(union(paths([...shapes,...strips])));
  }
  function assemble(shapes,opt){
    const B=bounds(shapes),cx=(B.x0+B.x1)/2,cy=(B.y0+B.y1)/2;
    const sx=opt.scaleX||1,sy=opt.scaleY||1,overlap=Math.max(.01,Math.min(.25,opt.overlap||.045)),out=[];
    const copy=(fn)=>out.push(...shapes.map(p=>({o:p.o.map(fn),h:(p.h||[]).map(h=>h.map(fn))})));
    if(opt.layout==='mirror'||opt.layout==='frieze'){
      const n=opt.layout==='mirror'?2:opt.repeat||4,dx=B.w*sx*(1-overlap);
      for(let i=0;i<n;i++){
        const sign=i%2===0?-1:1;copy(([x,y])=>[500+(i-(n-1)/2)*dx+(x-cx)*sx*sign,500+(y-cy)*sy]);
      }
    }else if(opt.layout==='radial'){
      const n=opt.repeat||6,R=B.h*sy*.47;
      for(let i=0;i<n;i++){const a=i*2*Math.PI/n,c=Math.cos(a),s=Math.sin(a);copy(([x,y])=>{let X=(x-cx)*sx,Y=(y-cy)*sy-R;return [500+X*c-Y*s,500+X*s+Y*c]})}
      const cr=Math.max(16,B.h*sy*.10);out.push({o:Array.from({length:64},(_,i)=>[500+cr*Math.cos(i*Math.PI/32),500+cr*Math.sin(i*Math.PI/32)]),h:[]});
    }else copy(([x,y])=>[500+(x-cx)*sx,500+(y-cy)*sy]);
    return out;
  }
  return {closeGaps,bridgeAll,assemble,area,bounds};
});
