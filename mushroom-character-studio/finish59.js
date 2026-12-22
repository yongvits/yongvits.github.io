const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export function joinLast(lines){
 const last=lines.at(-1);
 if(!last?.points||last.nodes||last.points.length<2)return;
 let p=last.points;
 if(distance(p[0],p.at(-1))<1&&p.length===2)return;
 const gap=Math.min(16,Math.max(5,last.width*.75));
 for(let pass=0;pass<2;pass++){
  let best=gap,hit;
  for(let i=0;i<lines.length-1;i++){
   const l=lines[i];
   if(!l.points||l.nodes||!!l.symmetry!==!!last.symmetry||l.hex!==last.hex||l.width!==last.width)continue;
   if(distance(l.points[0],l.points.at(-1))<1)continue;
   for(const a of [0,-1])for(const b of [0,-1]){
    const d=distance(p.at(a),l.points.at(b));if(d<best){best=d;hit={i,a,b}}
   }
  }
  if(!hit)break;
  const {i,a,b}=hit,q=lines.splice(i,1)[0].points.slice();
  if(a===0)p=p.slice().reverse();
  if(b===-1)q.reverse();
  p=p.concat(q.slice(best<.5?1:0));
 }
 if(p.length>3&&distance(p[0],p.at(-1))<gap&&p.some(v=>distance(v,p[0])>gap*2))p[p.length-1]=p[0].slice();
 last.points=p;
}
export function erase(lines,[x,y],r){
 return lines.flatMap(l=>{
  if(l.spans){
   const spans=[];
   let changed=false;
   for(const row of l.spans){
    const [a,b,h]=row,dx=Math.sqrt(r*r-(h-y)**2);
    if(!(dx>0)||x+dx<=a||x-dx>=b){spans.push(row);continue}
    changed=true;
    if(a<Math.floor(x-dx))spans.push([a,Math.floor(x-dx),h]);
    if(b>Math.ceil(x+dx))spans.push([Math.ceil(x+dx),b,h]);
   }
   return !changed?[l]:spans.length?[{...l,spans}]:[];
  }
  const parts=[];let run=[],changed=false;
  function finish(){if(run.length>1)parts.push({points:run,width:l.width,hex:l.hex});run=[]}
  const hit=r+l.width*.45;
  function test(p){if(distance(p,[x,y])<=hit){finish();changed=true}else run.push(p)}
  const pts=l.points;
  test(pts[0]);
  for(let j=1;j<pts.length;j++){
   const a=pts[j-1],b=pts[j],n=Math.max(1,Math.ceil(distance(a,b)/2));
   for(let i=1;i<=n;i++)test([a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n])
  }
  finish();return changed?parts:[l];
 });
}
