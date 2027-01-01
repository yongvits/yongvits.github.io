import type {HumanConfig} from '../src/human/runtime';
export type MixKey='asian'|'caucasian'|'african';
export const mixKeys:MixKey[]=['asian','caucasian','african'];
export type Mix=Record<MixKey,number>;
export const mixLabels:Record<MixKey,string>={asian:'Asian',caucasian:'European',african:'African'};
export const agePresets=[18,25,35,45,55,65,80,90];
export const mixPresets:{id:string,name:string,mix:Mix}[]=[
 {id:'asian',name:'Asian',mix:{asian:1,caucasian:0,african:0}},
 {id:'european',name:'European',mix:{asian:0,caucasian:1,african:0}},
 {id:'african',name:'African',mix:{asian:0,caucasian:0,african:1}},
 {id:'asian-european',name:'Asian + European',mix:{asian:.5,caucasian:.5,african:0}},
 {id:'asian-african',name:'Asian + African',mix:{asian:.5,caucasian:0,african:.5}},
 {id:'european-african',name:'European + African',mix:{asian:0,caucasian:.5,african:.5}},
 {id:'mixed',name:'Balanced mix',mix:{asian:1/3,caucasian:1/3,african:1/3}},
];
const clamp=(x:number,a:number,b:number)=>Math.min(b,Math.max(a,Number.isFinite(x)?x:a));
export const yearsOf=(c:HumanConfig)=>Math.round(18+72*clamp(c.age,0,1));
export const withAge=(c:HumanConfig,years:number):HumanConfig=>({...c,age:(clamp(years,18,90)-18)/72});
export function normalizedMix(c:Mix):Mix{
 const a=mixKeys.map(k=>clamp(c[k],0,1)),sum=a.reduce((x,y)=>x+y,0);
 return Object.fromEntries(mixKeys.map((k,i)=>[k,sum>1e-8?a[i]/sum:1/3])) as Mix;
}
// Largest-remainder percentages sum to 100 even for thirds.
export function mixPercentages(c:Mix):Mix{
 const mix=normalizedMix(c),p=mixKeys.map(k=>mix[k]*100),q=p.map(Math.floor);
 const ranks=[0,1,2].sort((a,b)=>(p[b]-q[b])-(p[a]-q[a]));
 const missing=100-q.reduce((a,b)=>a+b,0);for(let i=0;i<missing;i++)q[ranks[i]]++;
 return Object.fromEntries(mixKeys.map((k,i)=>[k,q[i]])) as Mix;
}
export function withMix(c:HumanConfig,mix:Mix):HumanConfig{return {...c,...normalizedMix(mix)}}
export function withMixShare(c:HumanConfig,k:MixKey,share:number):HumanConfig{
 const m=normalizedMix(c),v=clamp(share,0,1),rest=mixKeys.filter(x=>x!==k),sum=rest.reduce((s,x)=>s+m[x],0),next={...m,[k]:v};
 for(const a of rest)next[a]=(1-v)*(sum>1e-8?m[a]/sum:1/rest.length);
 return withMix(c,next);
}
export function resetIdentity(c:HumanConfig,defaults:HumanConfig):HumanConfig{
 return withMix({...c,age:defaults.age},defaults);
}
