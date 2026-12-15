// Lightweight acoustic approximation, not transcription or phoneme recognition.
// Estimate the first two vowel resonances in short, local PCM windows.
export const vowels=['A','E','I','O','U'];
const templates=[[[780,1350]],[[500,1950]],[[300,2350]],[[500,1050],[490,1490,.23]],[[315,825],[350,1550,.36]]];
const limit=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const rate=11025, n=320, order=12, step=25, start=175, end=3250;
const bins=1+Math.floor((end-start)/step);
const basis=Array.from({length:bins},(_,i)=>{
 const w=2*Math.PI*(start+i*step)/rate;
 return Array.from({length:order},(_,j)=>[Math.cos(w*(j+1)),Math.sin(w*(j+1))]);
});
const windowing=Float64Array.from({length:n},(_,i)=>.54-.46*Math.cos(2*Math.PI*i/(n-1)));
export function vowelTracker(){
 const raw=new Float64Array(n), x=new Float64Array(n), r=new Float64Array(order+1), a=new Float64Array(order+1);
 const prev=new Float64Array(order+1), envelope=new Float64Array(bins);
 const weights=new Float64Array(5), target=new Float64Array(5);
 function estimate(samples,sr){
  if(!Number.isFinite(sr)||sr<rate||samples.length<Math.ceil(sr/rate*(n+1)))return false;
  const stride=sr/rate, offset=samples.length-Math.ceil(stride*(n+1));
  let last=0;
  for(let i=0;i<=n;i++){
   // Average input over each output sample to limit aliasing.
   const left=offset+i*stride, right=left+stride;
   let sum=0;
   for(let j=Math.floor(left);j<right&&j<samples.length;j++)
    sum+=samples[j]*(Math.min(right,j+1)-Math.max(left,j));
   const v=sum/stride;
   if(i){raw[i-1]=v;x[i-1]=(v-.65*last)*windowing[i-1]}
   last=v;
  }
  // Do not force a vowel during breath, microphone noise or unvoiced consonants.
  let voicing=0;
  for(let lag=30;lag<=154&&voicing<.70;lag+=2){
   let cross=0,left=0,right=0;
   for(let i=lag;i<n;i+=2){const u=raw[i],v=raw[i-lag];cross+=u*v;left+=u*u;right+=v*v}
   voicing=Math.max(voicing,cross/Math.sqrt(Math.max(1e-12,left*right)));
  }
  if(voicing<.44)return false;
  for(let lag=0;lag<=order;lag++){
   let sum=0;for(let i=lag;i<n;i++)sum+=x[i]*x[i-lag];
   r[lag]=sum*Math.exp(-.5*(lag*.035)**2);
  }
  if(!(r[0]>1e-8))return false;
  a.fill(0);a[0]=1;let error=r[0]*1.001;
  for(let i=1;i<=order;i++){
   let sum=r[i];for(let j=1;j<i;j++)sum+=a[j]*r[i-j];
   const k=limit(-sum/error,-.992,.992);
   prev.set(a);
   for(let j=1;j<i;j++)a[j]=prev[j]+k*prev[i-j];
   a[i]=k;error*=1-k*k;
  }
  for(let i=0;i<bins;i++){
   let re=1,im=0;for(let j=0;j<order;j++){re+=a[j+1]*basis[i][j][0];im+=a[j+1]*basis[i][j][1]}
   envelope[i]=-Math.log(Math.max(1e-12,re*re+im*im));
  }
  let f1=0,f2=0,pr1=0,pr2=0;
  for(let i=2;i<bins-2;i++){
   const freq=start+i*step,p=envelope[i];
   if(p<=envelope[i-1]||p<envelope[i+1])continue;
   const span=7;
   const prominence=p-Math.max(envelope[Math.max(0,i-span)],envelope[Math.min(bins-1,i+span)]);
   if(prominence<.10)continue;
   if(!f1&&freq>=225&&freq<=1100){f1=freq;pr1=prominence;continue}
   if(f1&&freq>=Math.max(600,f1+225)&&freq<=3000){f2=freq;pr2=prominence;break}
  }
  if(!f2)return false;
  let best=Infinity;
  for(let i=0;i<5;i++){
   target[i]=Infinity;
   for(const [first,second,bias=0] of templates[i])
    target[i]=Math.min(target[i],bias+(Math.log(f1/first)/.34)**2+(Math.log(f2/second)/.36)**2);
   best=Math.min(best,target[i]);
  }
  let total=0;
  for(let i=0;i<5;i++)total+=(target[i]=Math.exp(-1.6*(target[i]-best)));
  const confidence=limit(1-best/4,0,1)*limit(Math.min(pr1,pr2)/.30,.5,1);
  for(let i=0;i<5;i++)target[i]*=confidence/total;
  return true;
 }
 return {
  update(samples,sr,volume,dt){
   if(volume<=.02||!samples||!estimate(samples,sr))target.fill(0);
   const alpha=1-Math.exp(-dt*(volume>.02?24:21));
   for(let i=0;i<5;i++)weights[i]+=(target[i]-weights[i])*alpha;
   return weights;
  },
  reset(){weights.fill(0);target.fill(0)}
 };
}
