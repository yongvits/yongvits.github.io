(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory;else root.makeThaiCandleHolder=factory(root.THREE)})(typeof globalThis!=='undefined'?globalThis:this,function(T){
 return function createHolder(options={}){
  const {style='lotus',height=1,width=1,socket=.25,well=.36,petals=10,relief=.85}=options;
  const count=Math.max(6,Math.min(16,Math.round(petals))),N=144;
  const round=style==='round', stepped=style==='octagon', cup=Math.max(.16,Math.min(.40,socket)),sink=Math.max(.12,Math.min(.6,well));
  // Closed profile: bottom center → foot → baluster → lotus bowl → rim → cavity → cavity floor center.
  // Amplitude is integrated in the surface rather than adding intersecting decorative meshes.
  const p=[
    [0,-1.55,0],[.80,-1.55,0],[.87,-1.52,0],[.91,-1.47,.012],[.91,-1.40,.012],[.86,-1.36,0],
    [.83,-1.32,0],[.76,-1.29,0],[.78,-1.23,.025],[.78,-1.16,.033],[.67,-1.12,.02],
    [.57,-1.05,.035],[.42,-.95,.055],[.33,-.84,.034],[.30,-.74,0],
    [.37,-.69,0],[.37,-.62,0],[.30,-.57,0],[.24,-.49,0],[.24,-.28,.015],
    [.29,-.17,.035],[.38,-.01,.045],[.41,.15,.048],[.34,.31,.03],[.26,.42,.005],
    [.25,.57,0],[.32,.65,0],[.35,.72,0],[.32,.78,0],
    [.39,.85,.015],[.44,.94,.035],[.54,1.06,.072],[.63,1.20,.075],[.68,1.31,.04],
    [.68,1.37,0],[.73,1.40,0],[.74,1.46,0],[.70,1.50,0],[.57,1.50,0],
    [cup+.035,1.50,0],[cup,1.47,0],[cup,1.50-sink+.035,0],[Math.max(.10,cup-.035),1.50-sink,0],[0,1.50-sink,0]];
  const samples=[];
  for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]);const k=Math.max(1,Math.min(10,Math.ceil(len/.05)));
   for(let j=0;j<k;j++){let t=j/k;const eased=t*t*(3-2*t);const u=(Math.abs(b[1]-a[1])<.075||a[0]===0||b[0]===0)?t:eased;samples.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*eased]);}}
  samples.push(p.at(-1));
  const pos=[],indices=[],rings=[];
  samples.forEach(([r,y,a])=>{
   if(r<1e-7){rings.push([pos.length/3]);pos.push(0,y*height,0);return}
   const ring=[];
   for(let j=0;j<N;j++){
    const th=j/N*Math.PI*2, phase=y*.10;
    let rr=r;
    if(!round){rr+=a*relief*(.5+.5*Math.cos(count*th+phase))*Math.pow(.5+.5*Math.cos(count*th+phase),.4);
      if(stepped && y<-.95){const taper=Math.max(0,Math.min(1,(-.95-y)/.20));const a8=((th+Math.PI/8)%(Math.PI/4))-Math.PI/8;rr*=1-taper*(1-Math.cos(Math.PI/8)/Math.cos(a8));}}
    ring.push(pos.length/3);pos.push(rr*Math.cos(th)*width,y*height,rr*Math.sin(th)*width);
   }
   rings.push(ring);
  });
  for(let i=0;i<rings.length-1;i++){const a=rings[i],b=rings[i+1];
   for(let j=0;j<N;j++){const k=(j+1)%N;
    if(a.length===1)indices.push(a[0],b[j],b[k]);
    else if(b.length===1)indices.push(a[j],b[0],a[k]);
    else indices.push(a[j],b[j],b[k],a[j],b[k],a[k]);
   }}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingBox();return geo;
 };
});
