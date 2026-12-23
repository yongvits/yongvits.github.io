// A small opaque triangle renderer for browsers with GPU acceleration disabled.
// Uses the same Three.js meshes, transforms, camera and material colours.
import * as T from 'three';
export class SoftwareRenderer {
  constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d');}
  setPixelRatio(){}
  setSize(w,h){
    const scale=Math.min(1,(this.maxEdge??780)/Math.max(w,h));
    this.canvas.width=Math.max(1,Math.round(w*scale));this.canvas.height=Math.max(1,Math.round(h*scale));
  }
  render(scene,camera){
    const w=this.canvas.width,h=this.canvas.height, image=this.ctx.createImageData(w,h);
    const depth=new Float32Array(w*h).fill(Infinity),rgba=image.data;
    scene.updateMatrixWorld();camera.updateMatrixWorld();
    const vp=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    const axis=new T.Vector3(0,1,0),point=new T.Vector3(),normal=new T.Vector3();
    scene.traverse(mesh=>{
      if(!mesh.isMesh||!mesh.visible)return;
      const geometry=mesh.geometry,pos=geometry.attributes.position,norm=geometry.attributes.normal;
      const matrix=new T.Matrix4().multiplyMatrices(vp,mesh.matrixWorld);
      const normals=new T.Matrix3().getNormalMatrix(mesh.matrixWorld);
      const v=new Float32Array(pos.count*4);
      const near=this.clipNear?new Uint8Array(pos.count):null;
      const fx=mesh.material.studioParams;
      const facing=fx?new Float32Array(pos.count):null;
      const rim=fx?new Float32Array(pos.count):null;
      const soft=T.MathUtils.smoothstep;
      const ink=fx?.ink64.value.clone().convertLinearToSRGB().toArray();
      const glow=fx?.glow64.value.clone().convertLinearToSRGB().toArray();
      const tint=fx?.tint64.value.toArray();
      const tex=mesh.material.map?.isDataTexture && geometry.attributes.uv ? mesh.material.map.image:null;
      const uv=geometry.attributes.uv?.array;
      const repeatU=mesh.material.map?.wrapS===T.RepeatWrapping,repeatV=mesh.material.map?.wrapT===T.RepeatWrapping;
      const paint=mesh.material.vertexColors?geometry.attributes.color:null;
      const shades=paint?new Float32Array(pos.count*4):null;
      const paintColor=new T.Color();
      for(let i=0;i<pos.count;i++){
        mesh.getVertexPosition(i,point);
        if(near){const e=matrix.elements;near[i]=e[3]*point.x+e[7]*point.y+e[11]*point.z+e[15]<=camera.near?1:0;}
        point.applyMatrix4(matrix);
        normal.fromBufferAttribute(norm,i).applyNormalMatrix(normals);
        normal.transformDirection(camera.matrixWorldInverse).applyAxisAngle(axis,.55850536-(this.angle??.55850536));
        const j=i*4;
        if(paint){
          paintColor.fromBufferAttribute(paint,i).multiply(mesh.material.color).convertLinearToSRGB();
          shades[j]=paintColor.r;shades[j+1]=paintColor.g;shades[j+2]=paintColor.b;
        }
        v[j]=(point.x*.5+.5)*w;v[j+1]=(.5-point.y*.5)*h;v[j+2]=point.z;
        const {x:nx,y:ny,z:nz}=normal;
        if(this.key65){
          const dot=normal.dot(this.key65),back=normal.dot(this.rim65);
          if(fx){v[j+3]=dot;facing[i]=Math.abs(nz);rim[i]=back}
          else v[j+3]=Math.sqrt(.51+.11*ny+.72*Math.max(0,dot)+.28*Math.max(0,back));
        }else v[j+3]=Math.sqrt(.61+.13*ny+.56*Math.max(0,-.48*nx+.73*ny+.48*nz)+.48*Math.max(0,.47*nx+.62*ny-.62*nz));
      }
      const color=mesh.material.color.clone().convertLinearToSRGB(),idx=geometry.index.array;
      for(let t=0;t<idx.length;t+=3){
        const a=idx[t]*4,b=idx[t+1]*4,c=idx[t+2]*4;
        if(near&&(near[a/4]||near[b/4]||near[c/4]))continue;
        const ax=v[a],ay=v[a+1],bx=v[b],by=v[b+1],cx=v[c],cy=v[c+1];
        const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
        if(det>=-.00001)continue;
        const right=Math.min(w-1,Math.ceil(Math.max(ax,bx,cx))),bottom=Math.min(h-1,Math.ceil(Math.max(ay,by,cy)));
        const left=Math.max(0,Math.floor(Math.min(ax,bx,cx))),top=Math.max(0,Math.floor(Math.min(ay,by,cy)));
        for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
          const u=((by-cy)*(x+.5-cx)+(cx-bx)*(y+.5-cy))/det;
          const s=((cy-ay)*(x+.5-cx)+(ax-cx)*(y+.5-cy))/det,q=1-u-s;
          if(Math.min(u,s,q)<0)continue;
          const z=u*v[a+2]+s*v[b+2]+q*v[c+2],pixel=y*w+x;
          if(z>=depth[pixel]||z< -1||z>1)continue;
          depth[pixel]=z;
          const shade=u*v[a+3]+s*v[b+3]+q*v[c+3];
          const light=fx&&this.key65?255:255*(!(mesh.material.userData.street||mesh.material.isMeshToonMaterial)?shade:shade<.77?.63:shade<.94&&this.style!=='Classic 80s'?.83:1.07),j=pixel*4;
          if(tex){
            const uu=u*uv[a/2]+s*uv[b/2]+q*uv[c/2],vv=u*uv[a/2+1]+s*uv[b/2+1]+q*uv[c/2+1];
            const tx=Math.min(tex.width-1,Math.max(0,Math.floor((repeatU?uu-Math.floor(uu):uu)*tex.width)));
            const ty=Math.min(tex.height-1,Math.max(0,Math.floor((repeatV?vv-Math.floor(vv):vv)*tex.height)));
            const offset=(ty*tex.width+tx)*4;
            for(let k=0;k<3;k++)rgba[j+k]=(mesh.material.userData.hair74||mesh.material.userData.ao75||mesh.material.userData.iris77||mesh.material.userData.fabric77)&&shades?(u*shades[a+k]+s*shades[b+k]+q*shades[c+k])*tex.data[offset+k]*light/255:tex.data[offset+k]*light/255*(mesh.material.userData.fabric77?[color.r,color.g,color.b][k]:1);
          }else if(shades){
            for(let channel=0;channel<3;channel++){
              rgba[j+channel]=(u*shades[a+channel]+s*shades[b+channel]+q*shades[c+channel])*light;
            }
          }else{
            rgba[j]=color.r*light;rgba[j+1]=color.g*light;rgba[j+2]=color.b*light;
          }
          if(fx&&this.key65){
            const interp=arr=>u*arr[a/4]+s*arr[b/4]+q*arr[c/4];
            const front=interp(facing),edge=fx.width64.value,cut=fx.cut65.value;
            const step=t=>soft(shade,t-fx.soft64.value,t+fx.soft64.value);
            const lit=step(cut),high=step(Math.min(.98,cut+.59))*fx.third64.value;
            const outline=edge?soft(front,edge,edge+.035):1;
            const shine=(1-soft(front,edge+.04,edge+.28))*soft(interp(rim)+.38,-.2,.45)*fx.strength64.value;
            const grain=fx.texture64.value*((((x*71+y*1337)^x*y)&255)/255-.5);
            for(let k=0;k<3;k++){
              const base=Math.sqrt(.29+.69*tint[k]);
              const level=base+(.96-.06*fx.third64.value-base)*lit+.14*high+grain;
              rgba[j+k]=(1-outline)*255*ink[k]+outline*(rgba[j+k]*level+glow[k]*shine*200+fx.plastic64.value*55*Math.pow(Math.max(0,shade),16));
            }
          }
          rgba[j+3]=255;
        }
      }
    });
    this.ctx.putImageData(image,0,0);
  }
}

