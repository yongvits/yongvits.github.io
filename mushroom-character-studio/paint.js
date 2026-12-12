// Resample at constant distance so smoothing is independent of pointer event rate.
export function smooth(raw,amount){
 if(raw.length<3)return raw;
 let path=[raw[0]];
 for(let i=1;i<raw.length;i++){
  const [x,y]=raw[i-1],dx=raw[i][0]-x,dy=raw[i][1]-y,n=Math.ceil(Math.hypot(dx,dy)/5);
  for(let j=1;j<=n;j++)path.push([x+dx*j/n,y+dy*j/n]);
 }
 for(let pass=0;pass<Math.ceil(amount*.23);pass++){
  path=path.map((p,i)=>i===0||i===path.length-1?p:p.map((v,k)=>(path[i-1][k]+2*v+path[i+1][k])/4));
 }
 return path;
}
export function outline(ctx,{points,width,hex}){
 ctx.strokeStyle=hex;ctx.lineCap=ctx.lineJoin='round';ctx.lineWidth=width;ctx.beginPath();
 for(const [x,y] of points)ctx.lineTo(x,y);
 ctx.stroke();
}
// Use only brush alpha as a boundary. Ignore guides and previous fills.
export function region(alpha,x,y,w=720,h=420){
 const start=Math.floor(y)*w+Math.floor(x);
 if(x<0||y<0||x>=w||y>=h||alpha[start*4+3]>70)return null;
 const seen=new Uint8Array(w*h),q=[start];seen[start]=1;
 for(let i=0;i<q.length;i++){
  const a=q[i];
  if(a<w||a>=w*(h-1)||a%w===0||a%w===w-1)return null;
  for(const b of [a-1,a+1,a-w,a+w])if(!seen[b]&&alpha[b*4+3]<=70){seen[b]=1;q.push(b)}
 }
 const spans=[];
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  if(!seen[j*w+i])continue;
  const left=i;
  while(seen[j*w+i])i++;
  spans.push([left,i,j]);
 }
 return spans;
}
