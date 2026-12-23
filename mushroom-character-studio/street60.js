import * as T from 'three';
const looks={
 mint:['varsity','#123947','#232039','#50ffcf'],
 citrus:['hoodie','#ff9828','#22243a','#eeff56'],
 berry:['track','#c92762','#241c40','#68eeff']
};
export function styled(s){
 if(!s.toon)return s;
 const v={...s};
 if(s.tall60)Object.assign(v,{labBody:true,build:'classic',height:85,width:38,legs:88,torso:58,headSize:14,armReach:78,volume:19,handSize:30,footSize:34});
 if(looks[s.look60]){
  const [outfit,shirt,pants,accent]=looks[s.look60];
  Object.assign(v,{outfit,shirt,pants,accent,bottom:'full',bottomColor:pants,outer:'off',fabric:'plain',socks:'off'});
 }

 return v;
}
export function wheels(body,x,start){
 const parts=body.children.slice(start),joint=x>0?'Foot_L':'Foot_R';
 const box=new T.Box3();
 for(const m of parts){
  m.updateMatrix();m.geometry.computeBoundingBox();
  box.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrix));
 }
 const k=(box.max.z-box.min.z)*body.scale.z/.348;
 const center=(box.max.z+box.min.z)/2;
 for(const m of parts){
  m.position.y+=.077*k/body.scale.y-box.min.y;
  // Roller hardware and the low boot are one rigid assembly. A tall
  // boot's existing shin/ankle transition remains flexible above it.
  if(m.name==='Shoe')m.userData.skateAnkle=.060*k;
  else if(!/Boot shaft|Boot band|Boot buckle|Buckle inset/.test(m.name)){
   m.userData.joint=joint;delete m.userData.ankleBlend;
  }
 }
 const add=(geo,color,y,z)=>{
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.68}));
  m.name='Inline';m.userData.joint=joint;m.userData.skateSupport=true;
  m.position.set(x,y*k/body.scale.y,center+(z-.046)*k/body.scale.z);
  m.scale.set(k/body.scale.x,k/body.scale.y,k/body.scale.z);body.add(m);
 };
 add(new T.BoxGeometry(.075,.052,.326),'#27203a',.068,.046);
 add(new T.BoxGeometry(.105,.016,.325),'#58ffe3',.082,.046);
 for(let i=0;i<4;i++){
  const z=-.08+i*.084;
  for(const [r,w,color] of [[.04,.049,'#ff6827'],[.024,.053,'#241e38'],[.011,.057,'#fff799']])
   add(new T.CylinderGeometry(r,r,w,20).rotateZ(Math.PI/2),color,.04,z);
 }
}
export function shade(root,s){
 if(!s.toon&&!s.storybook)return;
 const seen=new Set();
 root.traverse(o=>{
  const m=o.material;
  if(!m?.isMeshStandardMaterial||seen.has(m))return;
  seen.add(m);
  m.userData.street=true;
  m.customProgramCacheKey=()=>s.storybook?'storybook63':'street60';
  m.onBeforeCompile=shader=>{
   if(s.storybook){
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     float sun63=dot(normal,normalize(directionalLights[0].direction));
     float edge63=abs(dot(normal,normalize(vViewPosition)));
     vec3 paper63=mix(vec3(.61,.54,.57),vec3(1.04,1.,.86),smoothstep(-.08,.085,sun63));
     vec3 paint63=diffuseColor.rgb*paper63;
     outgoingLight=mix(paint63,outgoingLight,.18)+vec3(.027,.019,.011);
     outgoingLight+=vec3(.078,.058,.029)*smoothstep(.57,.95,sun63);
     outgoingLight=mix(vec3(.091,.054,.044),outgoingLight,smoothstep(.025,.079,edge63));
     #include <opaque_fragment>`);
    return;
   }
   Object.assign(shader.uniforms,{streetEdge:{value:(s.edge60??35)*.003},streetRim:{value:new T.Color(s.rim60||'#61ffe6')},streetShade:{value:new T.Color(s.shadow60||'#67508c')}});
   shader.fragmentShader='uniform float streetEdge; uniform vec3 streetRim,streetShade;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    float facing60=abs(dot(normal,normalize(vViewPosition)));
    vec3 key60=normalize(directionalLights[0].direction);
    float lit60=dot(normal,key60);
    vec3 base60=diffuseColor.rgb;
    vec3 tone60=mix(.32+.64*streetShade,vec3(.88),smoothstep(.08,.115,lit60));
    tone60+=.26*smoothstep(.66,.70,lit60);
    outgoingLight=base60*tone60+outgoingLight*.12;
    float rim60=(1.-smoothstep(streetEdge+.07,streetEdge+.28,facing60))*smoothstep(-.2,.45,dot(normal,directionalLights[1].direction)+.38);
    outgoingLight+=streetRim*rim60*.96;
    if(streetEdge>0.)outgoingLight=mix(vec3(.009,.006,.023),outgoingLight,smoothstep(streetEdge,streetEdge+.035,facing60));
    #include <opaque_fragment>`);
  };
 });
}
export function glide(t,arms,hips,spine,head,L){
 const s=Math.sin(t),c=Math.cos(t);
 hips.position.x+=.135*L*s;hips.position.y-=L*(.135+.046*c*c);
 spine.rotation.set(.32,-.23*c,-.15*s);head.rotation.set(-.22,.16*c,.09*s);
 for(const {arm,elbow,side:k} of arms){
  arm.rotation.set(-.24+.73*k*c,0,k*(-.26+.13*k*s));
  elbow.rotation.x=-.55+.22*k*c;
 }
 return (k,p)=>{
  const push=(1-k*s)*.5,recover=Math.max(0,k*c);
  p.x+=k*.225*L*push;p.z+=.18*L*k*s;
  p.y+=.089*L*recover**2;
  return .14*recover**2;
 };
}
