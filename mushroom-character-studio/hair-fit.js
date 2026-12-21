import * as T from 'three';
import {crossSection} from './faces.js?v=53.0';

// The head is an ellipse in each horizontal slice. Fit both axes and add
// clearance so the cap triangles stay outside the curved skin between vertices.
export function hairClearance(state, x, y, z, gap) {
  const height=(y-1.43)/(1+gap);
  if(Math.abs(height)>=1)return 1;

  const slice=Math.sqrt(1-height*height);
  const width=(.79+gap)*crossSection(state.face,height,state.jaw,state)*slice;
  const depth=(.70+gap)*slice;
  const radius=Math.hypot(x/width,z/depth);
  return radius>1e-6?Math.max(1,1/radius):1;
}

export function fitHairMesh(mesh,state,gap){
  mesh.updateMatrix();
  const inverse=mesh.matrix.clone().invert();
  const positions=mesh.geometry.attributes.position;
  const point=new T.Vector3();
  let changed=false;
  for(let i=0;i<positions.count;i++){
    point.fromBufferAttribute(positions,i).applyMatrix4(mesh.matrix);
    const fit=hairClearance(state,point.x,point.y,point.z,gap);
    if(fit===1)continue;
    point.x*=fit;
    point.z*=fit;
    point.applyMatrix4(inverse);
    positions.setXYZ(i,point.x,point.y,point.z);
    changed=true;
  }
  if(changed){
    positions.needsUpdate=true;
    mesh.geometry.computeVertexNormals();
    mesh.geometry.computeBoundingSphere();
  }
}

// Extend the open edge into the scalp. The visible cap keeps its clearance,
// while the underside bridges that clearance all the way into the skin.
export function closeHairline(mesh,state){
  const geometry=mesh.geometry;
  const {widthSegments,heightSegments}=geometry.parameters;
  const positions=Array.from(geometry.attributes.position.array);
  const uv=Array.from(geometry.attributes.uv.array);
  const indices=Array.from(geometry.index.array);
  const columns=widthSegments+1;
  const edgeStart=heightSegments*columns;
  let ringStart=edgeStart;
  for(const inset of [false,true]){
    const nextStart=positions.length/3;
    for(let column=0;column<columns;column++){
      const i=(edgeStart+column)*3;
      const [x,y,z]=positions.slice(i,i+3);
      const height=y-1.43;
      const slice=Math.sqrt(Math.max(0,1-height*height));
      const width=.79*crossSection(state.face,height,state.jaw,state)*slice;
      const depth=.70*slice;
      const distance=Math.hypot(x/width,z/depth);
      const scale=inset?Math.min(.96,.95/distance):.984;
      positions.push(x*scale,y+(inset?.006:-.009),z*scale);
      uv.push(column/widthSegments,0);
      if(column>0){
        const a=ringStart+column-1,b=a+1,c=nextStart+column-1,d=c+1;
        indices.push(b,a,d,a,c,d);
      }
    }
    ringStart=nextStart;
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.deleteAttribute('normal');
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
}

// TubeGeometry keeps open end rings. Add outward-facing triangles to both.
export function capLock(geometry){
  const {tubularSegments:steps,radialSegments:sides}=geometry.parameters;
  const indices=Array.from(geometry.index.array);
  const end=steps*(sides+1);
  for(let i=1;i<sides-1;i++)indices.push(0,i,i+1,end,end+i+1,end+i);
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
}

export function thickenHairSheet(mesh){
  const geometry=mesh.geometry;
  const points=Array.from(geometry.attributes.position.array);
  const outer=Array.from(geometry.index.array);
  const vertices=points.length/3;
  const indices=[...outer],boundary=new Map();
  for(let i=0;i<vertices;i++){
    const x=points[i*3],y=points[i*3+1],z=points[i*3+2];
    points.push(x*.905,y,z*.905);
  }
  for(let i=0;i<outer.length;i+=3){
    const [a,b,c]=outer.slice(i,i+3);
    indices.push(a+vertices,c+vertices,b+vertices);
    for(const [start,end] of [[a,b],[b,c],[c,a]]){
      const key=Math.min(start,end)*vertices+Math.max(start,end);
      if(boundary.has(key))boundary.delete(key);
      else boundary.set(key,[start,end]);
    }
  }
  for(const [a,b] of boundary.values())indices.push(b,a,a+vertices,b,a+vertices,b+vertices);
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geometry.deleteAttribute('normal');
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
}
