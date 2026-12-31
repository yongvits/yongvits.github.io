import {clothKind85,clothRelief85,paintCloth85,applyCloth85} from './cloth-detail85.js?v=1.85';
// Material construction details in rest-space UVs: no new vertices or joints.
// Map pixels stay attached to the original garment through every skeletal pose.
import * as T from 'three';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const dark=(raw,k,f)=>{for(let c=0;c<3;c++)raw[k+c]=Math.round(raw[k+c]*f)};
const light=(raw,k,a,tint=[239,223,197])=>{for(let c=0;c<3;c++)raw[k+c]=Math.round(raw[k+c]+(tint[c]-raw[k+c])*a)};
const isSport=s=>['pe','relay','track','gym','court','baseball'].includes(s.outfit);
const isTailored=s=>['salary','manager','bank','secretary','gakuran','blazer','vest','winter','prefect','commute','scarf'].includes(s.outfit);
const denim=s=>['denim','canvas','corduroy','twill'].includes(s.fabric)||['denim','workshop','overall','cargo','marina','fieldTee','tee','printTee','printLong'].includes(s.outfit);
const tailoredUpper=s=>['denim','workshop','cargo','plaid','commute','scarf','varsity','blazer','manager','salary','gakuran','track'].includes(s.outfit)||['jacket','vest'].includes(s.outer);

function style802(s){
  const sport=isSport(s), tailored=isTailored(s), jean=denim(s)&&!sport&&!tailored;
  return {sport,tailored,jean,strength:(sport?.55:tailored?.70:1)*(.76+.24*(s.stitch77??0)/100),grain:.028+.042*(s.fabricDetail77??0)/100};
}
function bounds(mesh){
 const p=mesh.geometry.attributes.position;let lo=Infinity,hi=-Infinity;
 for(let i=0;i<p.count;i++){const y=p.getY(i);lo=Math.min(lo,y);hi=Math.max(hi,y)}
 return [lo,hi];
}
function pointSegment(x,y,x1,y1,x2,y2){
 const dx=x2-x1,dy=y2-y1;
 const f=clamp(((x-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy||1));
 return Math.hypot(x-x1-f*dx,y-y1-f*dy);
}
function line(raw,W,H,points,{ink=.45,thread=.35,pixels=1.4,step=0,tint}={}){
 // Draw in pixel space within the line bounding box. No per-segment allocations.
 const pts=points.map(([u,v])=>[u*W,v*H]);
 let offset=0;
 for(let j=1;j<pts.length;j++){
  const [x1,y1]=pts[j-1],[x2,y2]=pts[j],dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
  const l=Math.floor(Math.min(x1,x2)-pixels-1),r=Math.ceil(Math.max(x1,x2)+pixels+1),b=Math.max(0,Math.floor(Math.min(y1,y2)-pixels-1)),t=Math.min(H-1,Math.ceil(Math.max(y1,y2)+pixels+1));
  for(let y=b;y<=t;y++)for(let x=l;x<=r;x++){
   const f=clamp(((x+.5-x1)*dx+(y+.5-y1)*dy)/(len*len||1));
   if(step&&(offset+f*len)%step>step*.64)continue;
   const dis=pointSegment(x+.5,y+.5,x1,y1,x2,y2),a=clamp(pixels+.5-dis);if(!a)continue;
   const k=(y*W+((x%W)+W)%W)*4;
   if(ink)dark(raw,k,1-ink*a);if(thread)light(raw,k,thread*a,tint);
  }
  offset+=len;
 }
}

export function topConstruction802(raw,W,H,s,lo,hi){
 const style=style802(s),f=style.strength,he=(v)=>(v-lo)/(hi-lo);
 // Fold/hem runs along bottom edge: stitched lines are away from chest logo.
 const hem=he(lo+.028);
 const lower=he(lo+.044);
 const base=1.3;
 line(raw,W,H,[[0,hem],[1,hem]],{ink:.19*f,thread:0,pixels:base});
 line(raw,W,H,[[0,lower],[1,lower]],{ink:.04*f,thread:.23*f,step:11,pixels:base});
 // Side seams and a tiny sleeve-transition at shoulder; no lines across art.
 for(const u of [.25,.75]){
  line(raw,W,H,[[u,lower],[u+.006,he(1.09)],[u,he(1.24)]],{ink:.23*f,thread:0,pixels:1.7});
  line(raw,W,H,[[u+.003,lower],[u+.009,he(1.09)],[u+.003,he(1.24)]],{ink:.08*f,thread:.25*f,step:10,pixels:1.2});
 }
 if(tailoredUpper(s)){
  // Back shoulder/yoke; avoid front logo/art and preserve existing panel patches.
  const yoke=he(1.19);
  line(raw,W,H,[[-.22,yoke+.025],[0,yoke],[.22,yoke+.025]],{ink:.23*f,thread:0,pixels:2.1});
  line(raw,W,H,[[-.22,yoke+.015],[0,yoke-.01],[.22,yoke+.015]],{ink:.08*f,thread:.31*f,step:12,pixels:1.3});
 }
 if(['jacket','vest'].includes(s.outer)){
   // Overlay borders have existing colors; stitch runs just outside the opening.
   for(const sign of [-1,1]){
    let side=.5+sign*.08;
    line(raw,W,H,[[side,he(lo+.055)],[side,he(1.17)],[.5+sign*.13,he(1.37)]],{ink:.13*f,thread:.21*f,step:11,pixels:1.4});
   }
 }
}

export function sleeveConstruction802(raw,W,H,s,short,long){
 const style=style802(s),f=style.strength,edge=short?.355:long?.93:.97;
 // Bare skin is outside the upper bound; do not draw any stitching on it.
 const above=edge-.038,down=edge-.018;
 line(raw,W,H,[[0,down],[1,down]],{ink:.19*f,thread:0,pixels:1.5});
 line(raw,W,H,[[0,above],[1,above]],{ink:.045*f,thread:.25*f,step:9,pixels:1.3});
 const u=.5;
 line(raw,W,H,[[u,.075],[u,down]],{ink:.16*f,thread:0,pixels:1.35});
 line(raw,W,H,[[u+.009,.075],[u+.009,above]],{ink:.04*f,thread:.20*f,step:10,pixels:1});
}

function makeBottom(mesh,s,style,hasSeat=false){
 const g=mesh.geometry,uv=g.attributes.uv,p=g.attributes.position;
 if(!uv||!p)return null;
 const [lo,hi]=bounds(mesh),height=hi-lo;
 if(height<1e-5)return null;
 const waist=mesh.name==='Pants waist',skirt=mesh.name==='Pleated skirt';
 const short=mesh.name.startsWith('Shorts.');
 const split=mesh.userData.split;
 let fabricLo=lo;
 // This same split array is used by the rig, so the skin/sock portion is
 // explicitly excluded from the texture (no stripe painted onto the bare calf).
 if(split){
   let first=Infinity;const rows=split.length;
   for(let i=0;i<rows;i++)if(split[i]==='bottom')first=Math.min(first,p.getY(i));
   if(!Number.isFinite(first))return null;
   fabricLo=first;
 }
 const clothHeight=Math.max(.001,hi-fabricLo),minV=clamp((fabricLo-lo)/height);
 for(let i=0;i<p.count;i++)uv.setY(i,(p.getY(i)-lo)/height);
 uv.needsUpdate=true;
 const high=!!clothKind85(s,'bottom'),W=high?512:256,H=(waist?128:384)*(high?2:1),raw=new Uint8Array(W*H*4),source=mesh.material;
 const seams85=[];const bottomLine=(pts,opt={})=>{const options={...opt,pixels:(opt.pixels??1.4)*(high?2:1),step:(opt.step??0)*(high?2:1)};line(raw,W,H,pts,options);seams85.push({points:pts,options});};
 const rgb=source.color.clone().convertLinearToSRGB().toArray().map(x=>Math.round(255*x));
 const neutral=source.vertexColors||!!split;const color=neutral?[255,255,255]:rgb;
 const {jean,tailored,sport,strength,grain}=style;
 const boot=['tallboot','groveHigh'].includes(s.footwear);
 // Auto/full trousers have a small fold. Cropped pants already have shaped
 // hem geometry, sports and tailored clothes get a plain finished hem.
 const rolled=jean&&!waist&&!skirt&&!sport&&!tailored&&!boot;
 const rollH=rolled?clamp(.055/clothHeight,.05,.19):.042;
 const hem=minV+(1-minV)*rollH;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const u=(x+.5)/W,v=(y+.5)/H,k=(y*W+x)*4;
  if(v<minV&&split){raw[k]=raw[k+1]=raw[k+2]=raw[k+3]=255;continue;}
  const f=(v-minV)/(1-minV||1),noise=(((x*1597334677)^(y*3812015801))>>>24)/255-.5;
  let q=1+grain*(Math.sin((x-y*2)*1.45)*.65+Math.cos((x+y)*1.9)*.45+noise*.60);
  if(jean)q+=grain*.58*Math.sin((x-y*2)*2.09);
  if(!waist&&!boot&&v<hem){const edge=clamp(f/rollH);q*=1+(.035-.045*Math.cos(edge*Math.PI))*strength;if(rolled&&edge>.13&&edge<.90)q*=1.13; if(rolled&&edge>.90)q*=.90;}
  if(waist&&v>.7&&v<.90)q*=1.045;
  if(tailored&&!waist&&!skirt){const crease=Math.min(Math.abs(u-.002),Math.abs(u-.998),Math.abs(u-.5));q*=1-.065*strength*Math.exp(-crease*crease/.00008)}
  for(let c=0;c<3;c++)raw[k+c]=clamp(Math.round(color[c]*q),0,255);
  raw[k+3]=255;
 }
 const f=strength,top=.96;
 if(waist){
  // Waistband + subtle topstitch. Upper area often covered by untucked top.
  bottomLine([[0,.72],[1,.72]],{ink:.20*f,thread:0,pixels:1.5});
  bottomLine([[0,.765],[1,.765]],{ink:.06*f,thread:.32*f,step:8,pixels:1.2});
  bottomLine([[0,.885],[1,.885]],{ink:.15*f,thread:0,pixels:1.35});
  // The rounded waist uses SphereGeometry UVs (front +Z at u=.25,
  // back -Z at u=.75). Keep both pocket pairs on this hip mesh; they
  // follow the Hips joint instead of moving down with the legs.
  if(!sport){
   for(const sign of [-1,1]){
    // Front slash pocket: rounded opening starts under waistband and
    // curves outward to the side seam.
    const front=.25,pts=[
      [front+sign*.105,.755],[front+sign*.105,.64],
      [front+sign*.116,.55],[front+sign*.145,.47],
      [front+sign*.195,.405],[front+sign*.235,.38]
    ];
    bottomLine(pts,{ink:.36*f,thread:0,pixels:1.8});
    if(jean)bottomLine(pts.map(([x,y])=>[x-sign*.010,y-.025]),{ink:.045*f,thread:.42*f,step:8,pixels:1.2});
    if(jean){
     // Project the pocket in back-view seat coordinates, then invert
     // the rounded seat's superellipsoid mapping at every sampled point.
     // This keeps its vertical edges straight instead of warping at the hips.
     const cx=sign*.46,w=.225,low=.27,high=.685;
     const outline=[[cx-w,high],[cx-w,low+.075],[cx,low],[cx+w,low+.075],[cx+w,high],[cx-w,high]];
     const toUV=([xx,v])=>{
      const pow=x=>Math.sign(x)*Math.pow(Math.abs(x),1/.67);
      const r=Math.sqrt(Math.max(.002,1-pow(v*2-1)**2));
      return [.75-Math.asin(clamp(pow(xx)/r,-.995,.995))/(2*Math.PI),v];
     };
     const sampled=points=>points.flatMap((p,i)=>i===points.length-1?[toUV(p)]:Array.from({length:8},(_,k)=>toUV([p[0]+(points[i+1][0]-p[0])*k/8,p[1]+(points[i+1][1]-p[1])*k/8])));
     bottomLine(sampled(outline),{ink:.19*f,thread:0,pixels:1.15});
     bottomLine(sampled(outline.map(([x,y])=>[cx+(x-cx)*.86,low+.025+(y-low)*.86])),{ink:.025*f,thread:.34*f,step:7,pixels:.85});

    }
   }
  }
 }else{
  if(!boot||split){
   const lineV=hem+.006*(1-minV),inside=minV+(1-minV)*rollH*.60;
   bottomLine([[0,lineV],[1,lineV]],{ink:.26*f,thread:0,pixels:1.8});
   bottomLine([[0,lineV+.013],[1,lineV+.013]],{ink:.03*f,thread:.36*f,step:8,pixels:1.2});
   if(rolled)bottomLine([[0,inside],[1,inside]],{ink:.06*f,thread:.32*f,step:7,pixels:1.2});
  }
  // Existing lathe front is u=0. Outer seam mirrored per leg.
  for(const u of [.25,.75]){
   bottomLine([[u,Math.min(top,hem+.015)],[u,top]],{ink:.24*f,thread:0,pixels:1.7});
   if(!sport)bottomLine([[u+.011,Math.min(top,hem+.015)],[u+.011,top]],{ink:.07*f,thread:.34*f,step:8,pixels:1.15});
  }
  if(!hasSeat&&!skirt&&!sport){
   const sign=Math.sign(mesh.position.x)||1,pocketLo=Math.max(hem+.075,.64),pocketHi=Math.min(.91,pocketLo+.24);
   if(pocketHi-pocketLo>.10){
    // Curved front pocket opening on the outside thigh, only on casual trousers.
    const a=sign*.245,b=sign*.19,c=sign*.12,e=sign*.095;
    const pts=[[a,pocketLo],[b,pocketLo+.035],[c,pocketHi-.055],[e,pocketHi]];
    bottomLine(pts,{ink:.36*f,thread:0,pixels:1.8});
    if(jean)bottomLine(pts.map(([x,y])=>[x-sign*.01,y-.012]),{ink:.045*f,thread:.42*f,step:8,pixels:1.2});
    // Proper five-sided patch pockets on the back of casual canvas/jeans.
    if(jean){
     const cx=.5-sign*.012,w=.105,low=Math.max(.68,hem+.045),high=Math.min(.94,low+.19);
     if(high<.94){
      const pp=[[cx-w,high],[cx-w,low+.037],[cx,low],[cx+w,low+.037],[cx+w,high],[cx-w,high]];
      bottomLine(pp,{ink:.19*f,thread:0,pixels:1.45});
      bottomLine(pp.map(([x,y])=>[cx+(x-cx)*.90,low+.012+(y-low)*.87]),{ink:.04*f,thread:.38*f,step:8,pixels:1.05});
     }
    }
   }
  }
 }
 const relief85=clothRelief85(W,H,s,'bottom',{minV,hem,waist,skirt,seams:seams85});paintCloth85(raw,relief85);
 const tex=new T.DataTexture(raw,W,H);tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
 const mat=source.clone();if(!neutral)mat.color.set(0xffffff);mat.map=tex;applyCloth85(mat,relief85);
 mat.roughness=({matte:.88,soft:.59,satin:.31})[s.fabricFinish77]??(jean?.86:source.roughness);
 mat.userData.garmentDetails802=true;mat.addEventListener('dispose',()=>tex.dispose());
 mesh.material=mat;return source;
}

export function bottomConstruction802(body,s,originalPants){
 const style=style802(s),unused=new Set(),hasSeat=body.children.some(m=>m.isMesh&&m.name==='Pants waist');
 for(const m of body.children){
   if(!m.isMesh)continue;
   if(m.name==='Pants waist'||m.name==='Pleated skirt'||m.name.startsWith('Shorts.')||(m.name==='Trouser leg'&&(m.material===originalPants||m.userData.split))){
    const original=makeBottom(m,s,style,hasSeat);if(original)unused.add(original);
   }
 }
 // Source pants material can be shared with another body mesh; retain if live.
 for(const m of body.children)if(m.isMesh)unused.delete(m.material);
 for(const mat of unused)mat.dispose();
}
