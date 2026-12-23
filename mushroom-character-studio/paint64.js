import * as T from 'three';
import {styleOf,controls64,paints} from './looks64.js?v=64.0';
export function paint64(root,s,live=false){
 const mode=styleOf(s);
 if(mode==='classic')return;
 const [edge,line,shade,bands,sharp,rim,power,grain]=controls64.map((k,i)=>s[k]??paints[mode][i]);
 const params={cut65:.07+(s.cut65??0)*.008,ink64:new T.Color(line),tint64:new T.Color(shade),glow64:new T.Color(rim),width64:edge*.003,soft64:.007+(100-sharp)*.0026,third64:bands===3?1:0,strength64:power*.01,texture64:grain*.0015,plastic64:mode==='vinyl'?1:0};
 const seen=new Set();
 root.traverse(o=>{
  const m=o.material;
  if(!m?.isMeshStandardMaterial||seen.has(m))return;
  seen.add(m);m.userData.street=true;
  if(mode==='vinyl'){m.roughness=.26;m.metalness=.03}
  if(live&&m.studioParams){for(const key in params)m.studioParams[key].value=params[key];return}
  m.studioParams=Object.fromEntries(Object.entries(params).map(([key,value])=>[key,{value}]));
  m.customProgramCacheKey=()=>'studio64-r77.3';
  m.onBeforeCompile=shader=>{
   let decl='';
   for(const [key,value] of Object.entries(params)){
    shader.uniforms[key]=m.studioParams[key];decl+='uniform '+(value.isColor?'vec3':'float')+' '+key+';\n';
   }
   shader.fragmentShader=decl+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 view64=normalize(vViewPosition);
    float facing64=abs(dot(normal,view64));
    vec3 key64=vec3(.4,.7,.5);
    #if NUM_DIR_LIGHTS > 0
      key64=normalize(directionalLights[0].direction);
    #endif
    float lit64=dot(normal,key64);
    float light64=smoothstep(cut65-soft64,cut65+soft64,lit64);
    vec3 tone64=mix(vec3(.29)+.69*tint64,vec3(.96-.12*third64),light64);
    tone64+=vec3(.26*third64*smoothstep(min(.98,cut65+.59)-soft64,min(.98,cut65+.59)+soft64,lit64));
    vec3 base64=diffuseColor.rgb*tone64;
    outgoingLight=mix(base64,outgoingLight,.12+.53*plastic64);
    outgoingLight+=plastic64*.24*pow(max(0.,dot(normal,normalize(view64+key64))),48.);
    float edge64=1.-smoothstep(width64+.04,width64+.28,facing64);
    vec3 rimDir64=normalize(vec3(-key64.x,.45,-key64.z));
    #if NUM_DIR_LIGHTS > 1
      rimDir64=directionalLights[1].direction;
    #endif
    outgoingLight+=strength64*glow64*edge64*smoothstep(-.2,.45,dot(normal,rimDir64)+.38);
    vec2 paper64=floor(gl_FragCoord.xy*.75);
    float noise64=fract(52.982*fract(dot(paper64,vec2(.06711056,.00583715))));
    outgoingLight*=1.+texture64*(noise64-.5);
    if(width64>0.)outgoingLight=mix(ink64,outgoingLight,smoothstep(width64,width64+.034,facing64));
    #include <opaque_fragment>`);
  };
 });
}
