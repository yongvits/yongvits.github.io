import {crossSection, faceNames, faceScale} from './faces.js';

const average = values => values.reduce((sum, value) => sum + value, 0) / values.length;
const slider = value => Math.round(Math.max(0, Math.min(100, value)));
const leftRim = [10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152];
const rightRim = [10,109,67,103,54,21,162,127,234,93,132,58,172,136,150,149,176,148,152];

function atHeight(points, y) {
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    if (a.y === b.y || (a.y - y) * (b.y - y) > 0) continue;
    return a.x + (b.x - a.x) * (y - a.y) / (b.y - a.y);
  }
  return points.at(-1).x;
}

export function fitPortrait(landmarks, width, height) {
  const points = landmarks.map(p => ({x:p.x * width, y:p.y * height}));
  const angle = Math.atan2(points[263].y - points[33].y, points[263].x - points[33].x);
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const p = points.map(({x, y}) => ({x:cos * x + sin * y, y:cos * y - sin * x}));
  const top = p[10].y, chin = p[152].y, faceHeight = chin - top;
  const level = y => (chin - y) / faceHeight;
  const faceWidth = p[454].x - p[234].x;
  const noseOffset = Math.abs(p[1].x - (p[234].x + p[454].x) / 2) / faceWidth;
  if (faceHeight <= 0 || faceWidth <= 0 || Math.abs(angle) > .55 || noseOffset > .125) {
    throw Error('Choose a photo facing the camera, with the full face visible.');
  }

  // Compare several rows of the jaw and cheeks against the same curves used by the mesh.
  const rows = [.22,.33,.45,.58,.72,.84];
  const sides = [leftRim, rightRim].map(rim => rim.map(i => p[i]));
  const widths = rows.map(row => Math.abs(atHeight(sides[0], chin - row * faceHeight)
    - atHeight(sides[1], chin - row * faceHeight)));
  const largest = Math.max(...widths);
  let fit = {cost:Infinity};
  for (const face of Object.keys(faceNames)) {
    const [sx, sy] = faceScale(face);
    for (let jaw = 0; jaw <= 100; jaw += 5) {
      const profile = rows.map(row => {
        const y = row * 1.87 - 1;
        return Math.sqrt(1 - y*y) * crossSection(face, y, jaw);
      });
      const widest = Math.max(...profile);
      const contour = average(profile.map((v, i) => (v / widest - widths[i] / largest)**2));
      const aspect = .79 * sx * 2 * widest / (1.87 * sy);
      const cost = contour + .10 * (aspect - 1.46 * largest / faceHeight)**2 + .00015 * ((jaw - 50) / 50)**2;
      if (cost < fit.cost) fit = {face, jaw, cost};
    }
  }
  const [sx, sy] = faceScale(fit.face);
  const modelWidth = .79 * sx * 2;
  const eyePairs = [[133,33,159,145],[362,263,386,374]];
  const eyeWidths = eyePairs.map(([inner,outer]) => Math.abs(p[inner].x-p[outer].x));
  const openness = average(eyePairs.map(([,,upper,lower],i) => (p[lower].y-p[upper].y)/eyeWidths[i]));
  const eyeTilt = average(eyePairs.map(([inner,outer],i) => Math.atan2(p[inner].y-p[outer].y,eyeWidths[i])));
  const eyeCenters = eyePairs.map(([inner,outer]) => ({x:(p[inner].x+p[outer].x)/2,y:(p[inner].y+p[outer].y)/2}));
  const eyeLevel = level(average(eyeCenters.map(eye => eye.y)));
  const eyeShape = openness < .23 ? 'narrow' : openness > .37 ? 'round' : 'almond';
  const eyeHeight = 1.48 + (eyeLevel-.64)*.85;
  const centerX = (eyeCenters[1].x-eyeCenters[0].x)/largest*modelWidth*.84/2;
  const eyeWidth = average(eyeWidths)/largest*modelWidth*1.06/sx;
  const halfEye = {round:.17, narrow:.205, almond:.184}[eyeShape];

  const browPairs = [[107,70,105],[336,300,334]];
  const browWidths = browPairs.map(([inner,outer]) => Math.abs(p[inner].x-p[outer].x));
  const browTilt = average(browPairs.map(([inner,outer],i) => Math.atan2(p[inner].y-p[outer].y,browWidths[i])));
  const browArch = average(browPairs.map(([inner,outer,peak],i) => ((p[inner].y+p[outer].y)/2-p[peak].y)/browWidths[i]));
  const browCenter = average(browPairs.map(([inner,outer]) => (p[inner].y+p[outer].y)/2));
  const browSpacing = Math.abs(p[336].x+p[300].x-p[107].x-p[70].x)/2/largest*modelWidth*.84/2;

  const noseWidth = Math.abs(p[327].x-p[98].x)/largest;
  const noseType = noseWidth > .25 ? 'flat' : noseWidth < .17 ? 'petite' : 'button';
  const mouthWidth = Math.abs(p[291].x-p[61].x)/largest;
  const mouthCenter = (p[13].y+p[14].y)/2;
  const mouthCurve = (mouthCenter-(p[61].y+p[291].y)/2)/faceHeight;
  const mouthOpen = (p[14].y-p[13].y)/faceHeight;
  return {
    face:fit.face, jaw:fit.jaw,
    eyeShape, eyes:slider((eyeWidth/(2*halfEye)-.83)/.0034),
    spacing:slider(50+(centerX/sx-.29)/.00155),
    eyeY:slider(50+(eyeHeight-1.48)/.0022), eyeAngle:slider(50+eyeTilt/.006),
    brows:browArch>.145?'high':browArch<.06?'straight':'soft',
    browSize:slider((average(browWidths)/largest*modelWidth/sx/.38-.4)/.012),
    browGap:slider(50+(browSpacing/sx-centerX/sx)/.002),
    browX:50, browAngle:slider(50+browTilt*200/Math.PI),
    browY:slider(50+((level(browCenter)-eyeLevel)*1.65+.045-.24)/.0022),
    noseType, nose:slider(50+(noseWidth-.21)*360),
    noseY:slider(50+(level(p[2].y)-.38)*1.36/.0018),
    mouth:mouthOpen>.035?(mouthCurve>.022?'grin':'open'):mouthCurve>.026?'smile':mouthCurve<-.012?'pout':'neutral',
    mouthWidth:slider((mouthWidth*modelWidth*.88/sx/2-.12)/.0018),
    mouthY:slider(50+(level(mouthCenter)-.27)*1.45/.0018)
  };
}
