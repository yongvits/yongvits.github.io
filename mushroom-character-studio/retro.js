import * as T from 'three';
export const styles=['Classic 80s','Anime 90s','Retro Manga','Vintage TV','Retro Game','Clean 3D'];
export const expressions={
 Custom:{},Happy:{mouth:'smile',eyeShape:'doe',mouthWidth:84,brows:'soft',blush:'oval'},
 Angry:{mouth:'pout',eyeShape:'heavy',brows:'angled',browY:21},
 Sad:{mouth:'pout',eyeShape:'down',brows:'soft',browY:76},
 Shock:{mouth:'open',eyeShape:'round',pupil:'slit',browY:96},
 Laugh:{mouth:'open',eyeShape:'closed',mouthWidth:100,browY:66,blush:'oval'},
 Cry:{mouth:'pout',eyeShape:'closed',browY:75,blush:'oval'},
 Sleepy:{mouth:'neutral',eyeShape:'sleepy',browY:35},
 Wink:{mouth:'smile',eyeShape:'oval',wink:true,blush:'marks'},
 Starstruck:{mouth:'gasp',eyeShape:'star',blush:'flush'},
 Lovestruck:{mouth:'cat',eyeShape:'heart',blush:'oval'},
 Dizzy:{mouth:'wavy',eyeShape:'spiral',browY:62},
 Cheeky:{mouth:'grin',eyeShape:'glance',brows:'angled',browY:43},
 Kitty:{mouth:'cat',eyeShape:'kitten',blush:'marks'}
};
export function skinBlush(state){
  return state.blushOverride ?? expressions[state.expression]?.blush ?? state.blush;
}
export const ratios={'Super Chibi':2,'Retro Chibi':2.5,'Gag Cartoon':3,'Classic Anime':4,'Teen Anime':5,'Retro Hero':6};
export function headSize(s){
  const ratio=ratios[s.proportion]||2;
  return (.83+s.headSize*.0032)*Math.pow(ratio-1,-.72);
}
export function toonMaterials(root,style){
  if(style==='Clean 3D')return;
  const levels=style==='Classic 80s'?[90,235]:[78,166,250];
  const map=new T.DataTexture(new Uint8Array(levels),levels.length,1,T.RedFormat);
  map.minFilter=map.magFilter=T.NearestFilter;map.needsUpdate=true;
  const materials=new Map();
  root.traverse(m=>{
    if(!m.isMesh)return;
    const old=m.material;
    if(!materials.has(old)){
      const color=old.color.clone();
      const mat=new T.MeshToonMaterial({color,gradientMap:map,side:old.side,vertexColors:old.vertexColors});
      materials.set(old,mat);old.dispose();
    }
    m.material=materials.get(old);
  });
  return map;
}
export function finish(image,style,radius){
  if(style==='Clean 3D')return;
  const {width:w,height:h,data:p}=image;
  const source=new Uint8ClampedArray(p);
  const offsets=[-radius,radius,-w*radius,w*radius];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const j=(y*w+x)*4;
    if(!source[j+3])continue;
    let r=p[j],g=p[j+1],b=p[j+2];
    if(radius&&x>=radius&&x<w-radius&&y>=radius&&y<h-radius){
      let edge=false;
      for(const offset of offsets){
        const k=j+4*offset;
        if(!source[k+3]||r+g+b-source[k]-source[k+1]-source[k+2]>254){edge=true;break;}
      }
      if(edge){p[j]=43;p[j+1]=31;p[j+2]=42;continue;}
    }
    if(style==='Retro Manga'){
      const lum=.3*r+.59*g+.11*b;
      r=g=b=lum<62?24:lum<171?((x+2*y)%5<2?70:222):249;
    }else if(style==='Retro Game'){
      r=Math.round(r/48)*48;g=Math.round(g/48)*48;b=Math.round(b/48)*48;
    }else if(style==='Vintage TV'){
      const k=y%3===0?.79:.95;r=r*k+16;g=g*k+12;b=b*k+8;
    }else if(style==='Classic 80s'){r=r*1.04+8;g=g*.98+4;b=b*.94+3;}
    else{const avg=(r+g+b)/3;r+=.19*(r-avg);g+=.19*(g-avg);b+=.19*(b-avg);}
    p[j]=r;p[j+1]=g;p[j+2]=b;
  }
}
