import * as T from 'three';
const TAU=Math.PI*2;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const wrap=x=>x-Math.round(x);
const ridge=(x,w)=>Math.exp(-((x/w)**2));
const soft=(x,a,b)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const collection={fieldTee:'cotton',marina:'stripe',orchard:'gingham',workshop:'denim',club29:'cotton',alpine:'knit'};
export function clothKind85(s,part){
 if(s.fabric==='plain')return null;
 if(s.fabric&&s.fabric!=='auto'&&s.fabric!=='plain')return ['cotton','denim'].includes(s.fabric)?s.fabric:null;
 if(part==='bottom')return ['pe','relay','track','gym','court','baseball','salary','manager','bank','secretary','gakuran','blazer','winter','prefect','commute','scarf'].includes(s.outfit)?null:'denim';
 const id=collection[s.outfit]||({overall:'denim',cargo:'denim',campus:'knit',vest:'knit',denim:'denim',plaid:'tartan',pullover:'knit',knit:'knit',scarf:'knit'})[s.outfit]||'cotton';
 return ['cotton','denim'].includes(id)?id:null;
}
// Paired cloth-pigment and height data from the same weave field.
// Y is in the mesh's original UV direction, so the fibers travel with the rig.
export function clothRelief85(W,H,s,part,{minV=0,maxV=1,hem=.055,waist=false,skirt=false,seams=[]}={}){
 const kind=clothKind85(s,part);if(!kind)return null;
 const denim=kind==='denim',detail=(s.fabricDetail77??0)/100,stitch=(s.stitch77??0)/100;
 const density=2**(-((s.fabricSize??50)-50)/50);
 const nx=Math.max(12,2*Math.round((part==='top'?144:part==='sleeve'?48:waist?144:108)*density/2)),
       ny=Math.max(12,6*Math.round((part==='top'?84:part==='sleeve'?108:waist?42:168)*density/6));
 // Quantized repeat counts keep the side seam periodic at the UV boundary.
 const h=new Float32Array(W*H),shade=new Float32Array(W*H);
 
 
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=y*W+x,u=(x+.5)/W,v=(y+.5)/H;
  if(v<minV||v>maxV)continue;
  const p=TAU*nx*u+.19*Math.sin(TAU*v*3)+.13*Math.sin(TAU*(u*7+v*2));
  const q=TAU*ny*v+.15*Math.sin(TAU*u*5);
  const warp=.5+.5*Math.cos(p),weft=.5+.5*Math.cos(q);
  const crossing=.5+.5*Math.cos((p+q)*.5);
  // Fine flattened woven fibers; denim uses a raised diagonal 2/1 twill.
  const diagonal=.5+.5*Math.cos(TAU*(nx*u*.5-ny*v/3));
  const weave=denim?(.38*Math.pow(warp,2.2)+.16*Math.pow(weft,1.6)+.46*Math.pow(diagonal,2.0)):(.55*Math.pow(warp,2)*(.55+.45*crossing)+.45*Math.pow(weft,2)*(1-.24*crossing));
  const side=Math.min(Math.abs(wrap(u-.25)),Math.abs(wrap(u-.75)));
  // Keep the stylized garment surface flat; only construction details
  // (seams, cuffs and topstitch) have relief, never artificial wrinkles.
  let seam=0;
  if(part==='top'){
   seam=.50*ridge(side,.0035)+.58*ridge(v-hem,.007)-.18*ridge(v-hem-.007,.004);
  }else if(part==='sleeve'){
   seam=.55*ridge(Math.abs(wrap(u-.5)),.008)+.65*ridge(v-(maxV<1?maxV-.020:.93),.008);
  }else if(!seams.length){
   seam=.54*ridge(side,.006)+.68*ridge(v-hem,.012)-.20*ridge(v-hem-.014,.007);
  }
  const mask=soft(v,minV,minV+.012)*(1-soft(v,maxV-.012,maxV));
  const rel=mask*((.14+.12*detail)*(weave-.42)+(.25+.15*stitch)*seam);
  h[i]=rel;
  shade[i]=mask*(((denim?.105:.092)+.062*detail)*(weave-.42)+.035*seam);
 }
 // The existing graphic pocket and stitch paths also drive normal height,
 // so no shadow appears offset from the linework. Keep bare skin flat.
 for(const {points,options} of seams){
  const px=options.pixels??1.4,step=options.step??0,thread=options.thread??0,ink=options.ink??0;
  const strength=thread>.1?.055+thread*.10:.045+ink*.12;
  let prior=0;
  for(let j=1;j<points.length;j++){
   const [x0,y0]=points[j-1],[x1,y1]=points[j],x=x0*W,y=y0*H,dx=(x1-x0)*W,dy=(y1-y0)*H,len=Math.hypot(dx,dy);
   const rad=Math.max(1.5,px+1);
   for(let yy=Math.max(0,Math.floor(Math.min(y,y+dy)-rad*2));yy<Math.min(H,Math.ceil(Math.max(y,y+dy)+rad*2));yy++){
    if((yy+.5)/H<minV||(yy+.5)/H>maxV)continue;
    for(let xx=Math.floor(Math.min(x,x+dx)-rad*2);xx<Math.ceil(Math.max(x,x+dx)+rad*2);xx++){
     const f=clamp(((xx+.5-x)*dx+(yy+.5-y)*dy)/(len*len||1));
     if(step&&(prior+f*len)%step>step*.64)continue;
     const dis=Math.hypot(xx+.5-x-f*dx,yy+.5-y-f*dy);
     if(dis>rad*2)continue;
     const i=yy*W+((xx%W)+W)%W;
     h[i]+=strength*ridge(dis,rad*.7);
    }
   }
   prior+=len;
  }
 }
 const data=new Uint8Array(W*H*4);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=y*W+x,k=i*4,l=y*W+(x+W-1)%W,r=y*W+(x+1)%W,b=Math.max(0,y-1)*W+x,t=Math.min(H-1,y+1)*W+x;
  const dx=(h[l]-h[r])*2.1,dy=(h[b]-h[t])*2.1,inv=1/Math.hypot(dx,dy,1);
  data[k]=Math.round(127.5*(1+dx*inv));data[k+1]=Math.round(127.5*(1+dy*inv));data[k+2]=Math.round(127.5*(1+inv));data[k+3]=255;
 }
 const normal=new T.DataTexture(data,W,H);normal.wrapS=T.RepeatWrapping;normal.wrapT=T.ClampToEdgeWrapping;normal.generateMipmaps=true;normal.minFilter=T.LinearMipmapLinearFilter;normal.magFilter=T.LinearFilter;normal.anisotropy=4;normal.needsUpdate=true;
 return {shade,normal,scale:denim?(waist?.45:.60):.53,kind};
}
export function paintCloth85(raw,relief){
 if(!relief)return;
 const f=relief.shade;for(let i=0;i<f.length;i++){
  const mul=1+f[i],k=4*i;for(let c=0;c<3;c++)raw[k+c]=Math.round(clamp(raw[k+c]*mul,0,255));
 }
}
export function applyCloth85(mat,relief){
 if(!relief)return;
 mat.normalMap=relief.normal;mat.normalScale.setScalar(relief.scale);mat.userData.clothDetail85=relief.kind;mat.addEventListener('dispose',()=>relief.normal.dispose());
}
