// Original, flat-color Thai street-food illustrations. Canvas artwork is baked
// into the existing DataTextures; no extra meshes or remote image dependencies.
const ink='#35484a', cream='#fff5dd', paper='#f9e8c5', green='#58947b';
function ellipse(c,x,y,rx,ry,color,stroke=null,lw=1.7){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}}
function path(c,pts,fill,stroke=ink,lw=1.6){c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1)) p.length===2?c.lineTo(...p):c.bezierCurveTo(...p);c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}}
function stroke(c,pts,color,lw=1.6){c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))p.length===2?c.lineTo(...p):c.bezierCurveTo(...p);c.strokeStyle=color;c.lineWidth=lw;c.stroke()}
function capsule(c,x,y,w,h,fill,edge=ink,r=3){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=1.5;c.stroke()}}
function herb(c,x,y){c.save();c.translate(x,y);c.rotate(-.55);ellipse(c,0,0,2.9,1.5,'#388b67');c.rotate(1.25);ellipse(c,3,0,2.8,1.2,'#6db586');c.restore()}
function noodle(c,variant){const broth=variant===1?'#c66f42':variant===2?'#bb965e':'#8b583c';
 ellipse(c,50,69,40,5,'#d5c3a2');
 // Bowl body, rim and deep broth.
 path(c,[[10,36],[13,59,29,70,50,72],[73,70,89,59,91,36]],cream);
 path(c,[[18,50],[29,59,68,65,83,50],[76,65,60,70,50,70],[29,70,22,60,18,50]],'#adc6b9',null);
 ellipse(c,50,37,41,22,cream,ink);ellipse(c,50,37,36,17,broth);
 c.save();c.beginPath();c.ellipse(50,37,35,17,0,0,Math.PI*2);c.clip();
 for(let i=0;i<9;i++){const y=29+i*2.6;stroke(c,[[18+i*.5,y],[33,y-8,43,y+10,57,y+1],[63,y-4,68,y-5,78,y+1]],i%3===0?'#fff0ad':'#efcd83',1.7)}
 for(const [x,y] of [[31,29],[60,28],[74,40]]){ellipse(c,x,y,6.3,4.8,variant===1?'#df9d65':'#e7c69b', '#9c6f4d',1);stroke(c,[[x-3,y-1],[x+2,y-3]],cream,1)}
 if(variant===1){for(const [x,y] of [[22,37],[46,29],[56,41]])path(c,[[x-4,y+3],[x-7,y-3,x+4,y-5,x+5,y],[x+3,y+2]],'#d98757','#854e3f',.8)}
 for(const [x,y] of [[30,40],[40,33],[54,39],[66,45],[50,26]])herb(c,x,y);
 for(const [x,y] of [[24,31],[43,44],[62,34],[79,35]])ellipse(c,x,y,1.5,1.2,'#a94435');
 c.restore();stroke(c,[[17,38],[28,56,73,57,83,38]],'#fff5dd',1.3);
 stroke(c,[[20,52],[37,61,65,63,80,53]],'#578982',3);
 for(const xx of [35,42])stroke(c,[[xx,55],[xx+2,61]],'#dfbd72',1.7);
 // Parallel bamboo chopsticks with dark outline.
 for(const d of [0,5]){stroke(c,[[61+d,28],[93+d,4]],ink,3.1);stroke(c,[[61+d,28],[93+d,4]],'#bf8c56',1.8)}
}
function skewers(c,variant){
 ellipse(c,50,68,41,5,'#d5c3a2');ellipse(c,51,47,44,24,'#ecf1d9',ink);ellipse(c,51,47,38,19,'#b5c4a1');
 // Folded banana leaf, sticky rice mound and individual grains.
 path(c,[[18,48],[34,27],[45,46],[36,62]],'#558671','#466d60',1);
 ellipse(c,29,49,12,10,'#fff1ce','#b9a17b',1);
 for(let i=0;i<15;i++){let x=21+(i%5)*4,y=43+Math.floor(i/5)*4;stroke(c,[[x,y],[x+2,y+1]],'#ceb995',.9)}
 if(variant!==2)for(let i=0;i<(variant===1?2:3);i++){
  c.save();c.translate(48+i*13,28+i*3);c.rotate(-.32);
  stroke(c,[[0,-14],[0,42]],'#724f39',3);stroke(c,[[0,-14],[0,42]],'#e2b578',1.5);
  for(let j=0;j<3;j++){
   let yy=j*12-8;path(c,[[-6,yy],[-10,yy+4,-6,yy+11,5,yy+10],[10,yy+7,8,yy-3,1,yy-1]],'#b86642','#804d33',1);
   stroke(c,[[-4,yy+3],[4,yy+6]],'#613e36',1.8);stroke(c,[[-3,yy+1],[2,yy]],'#e6ab69',1.9);
  }c.restore();
 }
 if(variant===2){ellipse(c,66,47,14,12,'#b7854d',ink);ellipse(c,66,43,13,11,'#f4dba0');for(let i=0;i<12;i++)stroke(c,[[59+i%4*4,37+Math.floor(i/4)*4],[61+i%4*4,39+Math.floor(i/4)*4]],'#bdac8c',1)}
 ellipse(c,84,64,11,4,cream,ink,1);ellipse(c,84,63,8,2.5,'#a85f44');herb(c,44,63);
}
function soy(c,variant){
 ellipse(c,48,70,42,4,'#d5c3a2');
 const x=variant===2?35:14;const coffee=variant===3;
 if(variant!==1&&variant!==4){path(c,[[x,20],[x+5,62,x+10,68,x+20,68],[x+31,68,x+35,62,x+38,20]],coffee?'#ba8d66':'#f4e8bd');
  path(c,[[x+6,30],[x+9,61],[x+14,64],[x+11,31]],'#fff2d4',null);
  path(c,[[x+24,29],[x+25,64],[x+33,61],[x+36,26]],coffee?'#896142':'#d7c39b',null);
  ellipse(c,x+19,20,19,6,cream,ink);ellipse(c,x+19,20,14,3.4,coffee?'#8b5b46':'#e9d3aa');
  stroke(c,[[x+23,51],[x+23,36]],'#58947b',6);stroke(c,[[x+19,43],[x+27,43]],'#58947b',3);
  if(coffee){stroke(c,[[x+25,19],[x+28,5],[x+36,4]],'#b07860',2.5)}
  else for(const d of [0,8])stroke(c,[[x+9+d,12],[x+4+d,7,x+13+d,3,x+10+d,0]],'#c4ac87',1)
 }
 if(variant===3||variant===4){const dx=variant===4?-16:0;ellipse(c,72+dx,54,25,13,cream,ink);ellipse(c,72+dx,54,21,9,'#d3dfc8');for(let i=0;i<2;i++){c.save();c.translate(66+dx+i*13,50+i*4);c.rotate(-.28+i*.28);capsule(c,-9,-11,18,22,'#bc8950','#876140',4);capsule(c,-7,-9,14,18,'#edce92',null,3);stroke(c,[[-3,-5],[3,-5]],'#f8e7b9',1.3);c.restore()}}else if(variant!==2){const dx=variant===1?-17:0;ellipse(c,72+dx,54,25,13,cream,ink);ellipse(c,72+dx,54,21,9,'#d3dfc8');
  for(let i=0;i<4;i++){c.save();c.translate(64+dx+(i%2)*14,46+Math.floor(i/2)*12);c.rotate((i%2?.5:-.4));path(c,[[-4,-11],[4,-14,8,-5,2,0],[8,5,4,13,-4,10],[-10,4,-8,-2,-4,-11]],'#dca65a','#936b48',1);stroke(c,[[-3,-8],[1,-4,0,4,-3,7]],'#f9df9c',2.3);c.restore()}
 }
 if(variant===0){ellipse(c,14,67,5,3,'#b8a15e');ellipse(c,21,70,4,2.5,'#b8a15e')}
}
function shop(c,kind,variant){
 ellipse(c,50,66,39,5,'#d5c3a2');
 if(kind==='record'){capsule(c,18,7,65,58,'#b57a63');ellipse(c,53,36,24,24,'#415052');ellipse(c,53,36,17,17,'#596668');ellipse(c,53,36,8,8,'#d7b16f');ellipse(c,53,36,2.2,2.2,cream);stroke(c,[[79,9],[60,27]],cream,2.8)}
 else if(kind==='barber'){capsule(c,39,5,21,56,'#fff0ce');for(let i=0;i<4;i++)path(c,[[40,11+i*12],[58,4+i*12],[58,11+i*12],[40,18+i*12]],i%2?'#518982':'#be7d63',null);ellipse(c,49,5,10,3,ink);ellipse(c,49,63,10,3,ink)}
 else if(kind==='skate'){c.save();c.translate(50,45);c.rotate(-.40);capsule(c,-35,-9,70,12,'#ba8e66',ink,6);ellipse(c,-23,6,6,6,'#68968e',ink);ellipse(c,23,6,6,6,'#68968e',ink);stroke(c,[[-22,-3],[22,-3]],cream,2);c.restore()}
 else{capsule(c,16,19,24,41,'#7aa496');capsule(c,20,8,16,11,'#e5d6ad');capsule(c,21,30,14,15,cream,null);capsule(c,45,14,36,48,'#dfb777');path(c,[[45,14],[51,5],[74,5],[81,14]],cream);stroke(c,[[51,30],[76,30]],'#b47e5b',4);ellipse(c,64,45,9,7,cream,ink,1)}
}
const groups={
 noodle:[['ก๋วยเตี๋ยวน้ำ','40'],['ต้มยำ','45'],['บะหมี่','45']],
 pork:[['หมูปิ้ง','10'],['ชุดหมูปิ้ง','35'],['ข้าวเหนียว','10']],
 soy:[['น้ำเต้าหู้','15'],['ปาท่องโก๋','10'],['น้ำเต้าหู้ร้อน','15']],
 cafe:[['กาแฟ','45'],['ขนมปัง','25'],['นมสด','35']],
 record:[['แผ่นเสียง',''],['ฟังเพลง',''],['เพลงใหม่','']],
 barber:[['ตัดผม',''],['แต่งทรง',''],['เปิดทุกวัน','']],
 skate:[['สเก็ต',''],['อุปกรณ์',''],['เปิดทุกวัน','']],
 general:[['ของใช้',''],['สินค้า',''],['เปิดทุกวัน','']]
};
export function foodKind792(label=''){return /ก๋วยเตี๋ยว/.test(label)?'noodle':/หมูปิ้ง/.test(label)?'pork':/น้ำเต้าหู้/.test(label)?'soy':/กาแฟ|คาเฟ่/.test(label)?'cafe':/เพลง|แผ่นเสียง/.test(label)?'record':/ผม|บาร์เบอร์/.test(label)?'barber':/สเก็ต|สตูดิโอ/.test(label)?'skate':'general'}
function draw(c,kind,variant,x,y,w,h){
 c.save();const sc=Math.min(w/100,h/77);c.translate(x+(w-100*sc)/2,y+(h-77*sc)/2);c.scale(sc,sc);c.lineJoin='round';c.lineCap='round';
 if(kind==='noodle')noodle(c,variant);else if(kind==='pork')skewers(c,variant);else if(kind==='soy')soy(c,variant);else if(kind==='cafe')soy(c,variant===0?3:variant===1?4:2);else shop(c,kind,variant);c.restore()
}
function label(c,str,x,y,size,maxWidth,color=ink,align='center',family='"Noto Sans Thai","Thonburi",sans-serif'){let s=size;c.font='700 '+s+'px '+family;while(c.measureText(str).width>maxWidth&&s>8){c.font='700 '+(--s)+'px '+family}c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(str,x,y)}
export function paintMenu792(c,W,H,tint,kind){const pad=Math.max(4,H*.04);c.fillStyle=cream;c.fillRect(pad,pad,W-pad*2,H-pad*2);c.fillStyle=tint;c.fillRect(pad,pad,W-2*pad,H*.17);
 label(c,['noodle','pork','soy','cafe'].includes(kind)?'เมนู':'แนะนำ',W/2,H*.125,H*.10,W-pad*4,cream);
 const rows=groups[kind]||groups.general;
 for(let i=0;i<3;i++){const y=H*(.22+i*.239),rh=H*.224;
  c.fillStyle=i%2?'#e8d6af':'#f4e4c2';c.fillRect(pad*1.5,y,W-pad*3,rh);
  draw(c,kind,i,pad*1.6,y,W*.55,rh);label(c,rows[i][0],W*.755,y+rh*.37,H*.060,W*.39,ink);
  if(rows[i][1])label(c,rows[i][1]+' ฿',W*.755,y+rh*.72,H*.069,W*.36,tint,'center','Arial,"DejaVu Sans","Noto Sans Thai",sans-serif');
 }
}
export function paintPoster792(c,W,H,tint,kind,caption){const pad=Math.max(4,H*.05);c.fillStyle=paper;c.fillRect(pad,pad,W-pad*2,H-pad*2);
 ellipse(c,W*.5,H*.41,W*.38,H*.30,'#e3d4ac');draw(c,kind,0,W*.07,H*.08,W*.86,H*.65);
 c.fillStyle=tint;c.fillRect(pad,H*.76,W-pad*2,H*.19);label(c,caption,W/2,H*.85,H*.115,W-pad*4,cream);
}
