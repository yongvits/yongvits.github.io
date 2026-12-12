// Match simple silhouettes and solid colors to existing avatar parts.
const luma = ([r,g,b]) => .2126*r + .7152*g + .0722*b;
const gap = (a,b) => Math.hypot(...a.map((v,i) => v-b[i]));
const hex = rgb => '#' + rgb.map(v => v.toString(16).padStart(2,'0')).join('');

export function portraitStyle(p, w, h, ctx, skin) {
  const image = ctx.getImageData(0,0,w,h).data;
  const center = p[10];
  const fw = Math.hypot((p[454].x-p[234].x)*w, (p[454].y-p[234].y)*h);
  const fh = Math.hypot((p[152].x-center.x)*w, (p[152].y-center.y)*h);
  const dx = (p[263].x-p[33].x)*w, dy = (p[263].y-p[33].y)*h;
  const angle = Math.atan2(dy,dx), cos = Math.cos(angle), sin = Math.sin(angle);
  function pixel(origin,x,y) {
    const px = Math.round(origin.x*w + cos*x - sin*y);
    const py = Math.round(origin.y*h + sin*x + cos*y);
    if (px<0 || px>=w || py<0 || py>=h) return null;
    const offset = 4*(px+py*w);
    return [image[offset],image[offset+1],image[offset+2]];
  }
  const skinRGB = skin.slice(1).match(/../g).map(v => parseInt(v,16));
  const crown = [];
  for (const y of [-.035,-.085,-.14,-.20]) {
    for (const x of [-.34,-.22,-.11,0,.11,.22,.34]) {
      const rgb = pixel(center,x*fw,y*fh);
      if (rgb) crown.push(rgb);
    }
  }
  const background = [-.74,.74].map(x => pixel(center,x*fw,-.08*fh)).filter(Boolean);
  const candidates = crown.filter(rgb => gap(rgb,skinRGB)>44 && background.every(bg => gap(rgb,bg)>29));
  let hairFit = {};
  if (candidates.length >= 5) {
    const cluster = candidates.map(rgb => candidates.filter(other => gap(rgb,other)<33))
      .sort((a,b) => b.length-a.length)[0];
    if (cluster.length >= 5) {
      const hairRGB = [0,1,2].map(i => cluster.map(rgb => rgb[i]).sort((a,b)=>a-b)[Math.floor(cluster.length/2)]);
      const hairAt = (x,y) => {
        const rgb = pixel(center, x*fw, y*fh);
        return rgb && gap(rgb,hairRGB)<50 && gap(rgb,skinRGB)>35;
      };
      const left = [.63,.78,.93].filter(y => hairAt(-.55,y)).length;
      const right = [.63,.78,.93].filter(y => hairAt(.55,y)).length;
      const fringe = [-.24,-.12,0,.12,.24].filter(x => hairAt(x,.16)).length;
      const hair = left+right>=4 ? (fringe>=3?'bangsLong':'straightLob')
        : left+right>=2 ? 'earLength' : fringe>=3 ? 'shortFringe' : 'shortTaper';
      hairFit = {hair,hairColor:hex(hairRGB)};
    }
  } else if (crown.length>=18 && crown.filter(rgb => gap(rgb,skinRGB)<30).length>crown.length*.8) {
    hairFit = {hair:'bald'};
  }

  const eyes = [[33,133],[263,362]].map(([a,b])=>({
    x:(p[a].x+p[b].x)/2, y:(p[a].y+p[b].y)/2
  }));
  const eyeWidth = Math.hypot((p[33].x-p[133].x)*w,(p[33].y-p[133].y)*h);
  const eyeGap = Math.hypot((eyes[0].x-eyes[1].x)*w,(eyes[0].y-eyes[1].y)*h);
  // A rim should be darker than both neighboring patches, on both lenses.
  function rimAt(eye,x,y,nx,ny) {
    const probes = [-.025,0,.025].map(t=>pixel(eye,(x+t*nx)*eyeWidth,(y+t*ny)*eyeWidth)).filter(Boolean);
    const a = pixel(eye,(x-.10*nx)*eyeWidth,(y-.10*ny)*eyeWidth);
    const b = pixel(eye,(x+.10*nx)*eyeWidth,(y+.10*ny)*eyeWidth);
    if (!probes.length || !a || !b) return null;
    const core = probes.reduce((best,rgb)=>luma(rgb)<luma(best)?rgb:best);
    return Math.min(luma(a),luma(b))-luma(core)>17 ? core : null;
  }
  const bridge = [.37,.5,.63].some(f => [-.28,-.15,-.02].some(y=>rimAt(eyes[0],eyeGap*f/eyeWidth,y,0,1)));
  let best = {score:0};
  if (bridge) {
    for (const [frames,ratio,power] of [['circle',.79,1],['oval',.58,1],['box',.65,.58],['narrow',.48,.57]]) {
      for (const radius of [.66,.78,.90]) for (const offset of [-.12,0,.12]) {
        const hits = eyes.map(eye => Array.from({length:15},(_,i)=>{
          const t = Math.PI*i/14, x = Math.cos(t), y = Math.sin(t);
          return rimAt(eye,radius*Math.sign(x)*Math.abs(x)**power,
            offset+radius*ratio*y**power,x,y);
        }).filter(Boolean));
        const score = Math.min(hits[0].length,hits[1].length);
        if (score > best.score) best = {score,frames,hits};
      }
    }
  }
  if (best.score < 7) return {...hairFit,frames:'off'};
  const samples = best.hits.flat().sort((a,b)=>luma(a)-luma(b));
  return {...hairFit,frames:best.frames,frameColor:hex(samples[Math.floor(samples.length/2)])};
}
