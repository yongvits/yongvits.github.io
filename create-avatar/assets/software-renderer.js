/* CPU raster fallback when a browser cannot initialize WebGL. */
(function(root){
'use strict';
class SoftRenderer{
 constructor(){this.domElement=document.createElement('canvas');this.context=this.domElement.getContext('2d',{alpha:true});if(!this.context)throw Error('Canvas unavailable');this.capabilities={getMaxAnisotropy:()=>1};this.pixelRatio=1;this.width=0;this.height=0;this.domElement.dataset.renderer='software'}
 setPixelRatio(n){this.pixelRatio=Math.min(n,1.2)}
 setSize(w,h){let scale=Math.min(this.pixelRatio,720/Math.max(w,h)),W=Math.max(1,Math.round(w*scale)),H=Math.max(1,Math.round(h*scale));if(W===this.width&&H===this.height)return;this.width=W;this.height=H;this.domElement.width=W;this.domElement.height=H;this.depth=new Float32Array(W*H);this.frame=this.context.createImageData(W,H)}
 dispose(){}
 render(scene,camera){
  if(!this.frame)return;camera.updateMatrixWorld();scene.updateMatrixWorld();const THREE=root.THREE;const pmat=new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  const W=this.width,H=this.height,depth=this.depth,pix=this.frame.data;depth.fill(Infinity);pix.fill(0);
  scene.traverse(obj=>{
   if(!obj.isMesh||!obj.visible||obj.material.wireframe)return;
   const geo=obj.geometry,pos=geo.attributes.position.array,nor=geo.attributes.normal?.array,col=geo.attributes.color?.array,idx=geo.index.array,n=pos.length/3;
   const m=new THREE.Matrix4().multiplyMatrices(pmat,obj.matrixWorld).elements;
   const sx=new Float32Array(n),sy=new Float32Array(n),sz=new Float32Array(n),sh=new Float32Array(n);
   for(let i=0;i<n;i++){let a=i*3,x=pos[a],y=pos[a+1],z=pos[a+2],w=m[3]*x+m[7]*y+m[11]*z+m[15];if(w<=0){sz[i]=Infinity;continue}
    sx[i]=((m[0]*x+m[4]*y+m[8]*z+m[12])/w*.5+.5)*W;sy[i]=(.5-(m[1]*x+m[5]*y+m[9]*z+m[13])/w*.5)*H;sz[i]=(m[2]*x+m[6]*y+m[10]*z+m[14])/w;
    sh[i]=nor?Math.min(1,.5+.43*Math.max(0,nor[a]*.36+nor[a+1]*.62+nor[a+2]*.69)+.12*Math.max(0,-nor[a]*.6+nor[a+1]*.5-nor[a+2]*.62)):.8;
   }
   const base=obj.material.color||{r:.5,g:.5,b:.5},rgb=col||null,toSRGB=x=>Math.round(255*Math.max(0,Math.min(1,x))**(1/2.2));
   for(let f=0;f<idx.length;f+=3){let a=idx[f],b=idx[f+1],c=idx[f+2];if(!Number.isFinite(sz[a]+sz[b]+sz[c]))continue;
    let ax=sx[a],ay=sy[a],bx=sx[b],by=sy[b],cx=sx[c],cy=sy[c],den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(den)<.03)continue;
    let minx=Math.max(0,Math.floor(Math.min(ax,bx,cx))),maxx=Math.min(W-1,Math.ceil(Math.max(ax,bx,cx))),miny=Math.max(0,Math.floor(Math.min(ay,by,cy))),maxy=Math.min(H-1,Math.ceil(Math.max(ay,by,cy)));if(minx>maxx||miny>maxy)continue;
    let z0=sz[a],z1=sz[b],z2=sz[c],s0=sh[a],s1=sh[b],s2=sh[c];let r=rgb?(rgb[a*3]+rgb[b*3]+rgb[c*3])/3:base.r,g=rgb?(rgb[a*3+1]+rgb[b*3+1]+rgb[c*3+1])/3:base.g,bl=rgb?(rgb[a*3+2]+rgb[b*3+2]+rgb[c*3+2])/3:base.b;
    let lr=toSRGB(r),lg=toSRGB(g),lb=toSRGB(bl);
    for(let yy=miny;yy<=maxy;yy++)for(let xx=minx;xx<=maxx;xx++){let u=((by-cy)*(xx+.5-cx)+(cx-bx)*(yy+.5-cy))/den,v=((cy-ay)*(xx+.5-cx)+(ax-cx)*(yy+.5-cy))/den,t=1-u-v;if(u<0||v<0||t<0)continue;
     let z=u*z0+v*z1+t*z2,id=yy*W+xx;if(z>=depth[id])continue;depth[id]=z;const s=(u*s0+v*s1+t*s2)**.4545,o=id*4;pix[o]=lr*s;pix[o+1]=lg*s;pix[o+2]=lb*s;pix[o+3]=255}
   }
  });
  this.context.putImageData(this.frame,0,0);
 }
}
root.MushroomSoftRenderer=SoftRenderer;
})(window);
