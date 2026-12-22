import * as T from 'three';

export const ends={armTop:'Upper arm',armEnd:'Wrist',legTop:'Upper leg',legEnd:'Ankle'};
export const percent=value=>70+.6*(value??50);
export const thickness=(state,key)=>percent(state[key])/100;

// The shoulder and wrist closures are the only curved portions of the profile.
// Duplicate rings at a short cuff preserve the boundary between cloth and skin.
export function sleeveProfile(state,length,base,short,long){
 const bulk=(75+state.volume)/100;
 const width=t=>base*bulk*T.MathUtils.lerp(thickness(state,'armTop'),thickness(state,'armEnd'),t);
 const rows=[],fabric=long?1.07:short?1.12:.94,tip=short?.77:fabric;
 const add=(t,k)=>rows.push(new T.Vector2(width(t)*k,length*t));
 for(let i=0;i<=8;i++){
   const a=i*Math.PI/16;
   add(.085*(1-Math.cos(a)),fabric*Math.sin(a));
 }
 if(short){add(.37,fabric);add(.37,tip)}
 add(.959,tip);
 for(let i=1;i<=7;i++){
   const a=i*Math.PI/14;
   add(.959+.041*Math.sin(a),tip*Math.cos(a));
 }
 return new T.LatheGeometry(rows,40);
}

// A rounded seat, widest just below the shirt and closing between the two legs.
export function seat(body,material,y,spread,rad){
 const mesh=new T.Mesh(new T.SphereGeometry(1,48,32),material);
 mesh.name='Pants waist';mesh.userData.editKey='bottom';mesh.userData.joint='Hips';
 const top=y(.766),low=y(.548),p=mesh.geometry.attributes.position;
 for(let i=0;i<p.count;i++){
   const a=p.getX(i),b=p.getY(i),c=p.getZ(i);
   const curve=v=>Math.sign(v)*Math.pow(Math.abs(v),.67);
   p.setXYZ(i,(spread+rad*.995)*curve(a),low+(top-low)*(.5+.5*curve(b)),rad*1.21*curve(c));
 }
 mesh.geometry.computeVertexNormals();body.add(mesh);
}
