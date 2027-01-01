/**
 * GNM Body Interactive 3D Explorer (Section 4) — Google GNM Apache-2.0
 * Modified by Mushroom Studio: presets, export, projects and responsive UI.
 * Pure-JS exact forward pass for GNM Body (64 control joints,
 * bone-aligned rotations, 88-joint swing-twist deformation rig, K=5 sparse LBS accurate to <1.3e-6 m).
 * 100% self-contained, relative-path compatible for static hosting.
 */
(function (root) {
  'use strict';

  function decodeB64(b64, TypedArr) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TypedArr(bytes.buffer);
  }

  function srgbToLinear(c) {
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  }

  function unpackSparseBasis(obj) {
    const counts = obj.counts;
    const scales = obj.scales;
    const allIdx = decodeB64(obj.indices, Uint16Array);
    const allDel = decodeB64(obj.deltas, Int16Array);
    const comps = new Array(counts.length);
    let offset = 0;
    for (let k = 0; k < counts.length; k++) {
      const cnt = counts[k];
      const sc = scales[k];
      const idx = allIdx.subarray(offset, offset + cnt);
      const del = new Float32Array(cnt * 3);
      for (let i = 0; i < cnt * 3; i++) {
        del[i] = allDel[offset * 3 + i] * sc;
      }
      comps[k] = { count: cnt, indices: idx, deltas: del };
      offset += cnt;
    }
    return comps;
  }

  function axisAngleToRotMat(rx, ry, rz, out, offset) {
    const theta2 = rx * rx + ry * ry + rz * rz;
    if (theta2 < 1e-16) {
      out[offset] = 1; out[offset + 1] = 0; out[offset + 2] = 0;
      out[offset + 3] = 0; out[offset + 4] = 1; out[offset + 5] = 0;
      out[offset + 6] = 0; out[offset + 7] = 0; out[offset + 8] = 1;
      return;
    }
    const theta = Math.sqrt(theta2);
    const inv = 1.0 / theta;
    const kx = rx * inv, ky = ry * inv, kz = rz * inv;
    const s = Math.sin(theta);
    const omc = 1.0 - Math.cos(theta);
    out[offset]     = 1.0 + omc * (kx * kx - 1.0);
    out[offset + 1] = -s * kz + omc * kx * ky;
    out[offset + 2] =  s * ky + omc * kx * kz;
    out[offset + 3] =  s * kz + omc * ky * kx;
    out[offset + 4] = 1.0 + omc * (ky * ky - 1.0);
    out[offset + 5] = -s * kx + omc * ky * kz;
    out[offset + 6] = -s * ky + omc * kz * kx;
    out[offset + 7] =  s * kx + omc * kz * ky;
    out[offset + 8] = 1.0 + omc * (kz * kz - 1.0);
  }

  function mat3Mul(A, ao, B, bo, out, oo) {
    const a00 = A[ao],     a01 = A[ao + 1], a02 = A[ao + 2];
    const a10 = A[ao + 3], a11 = A[ao + 4], a12 = A[ao + 5];
    const a20 = A[ao + 6], a21 = A[ao + 7], a22 = A[ao + 8];
    const b00 = B[bo],     b01 = B[bo + 1], b02 = B[bo + 2];
    const b10 = B[bo + 3], b11 = B[bo + 4], b12 = B[bo + 5];
    const b20 = B[bo + 6], b21 = B[bo + 7], b22 = B[bo + 8];
    out[oo]     = a00 * b00 + a01 * b10 + a02 * b20;
    out[oo + 1] = a00 * b01 + a01 * b11 + a02 * b21;
    out[oo + 2] = a00 * b02 + a01 * b12 + a02 * b22;
    out[oo + 3] = a10 * b00 + a11 * b10 + a12 * b20;
    out[oo + 4] = a10 * b01 + a11 * b11 + a12 * b21;
    out[oo + 5] = a10 * b02 + a11 * b12 + a12 * b22;
    out[oo + 6] = a20 * b00 + a21 * b10 + a22 * b20;
    out[oo + 7] = a20 * b01 + a21 * b11 + a22 * b21;
    out[oo + 8] = a20 * b02 + a21 * b12 + a22 * b22;
  }

  // Swing-twist axial rotation decomposition
  function twistAngle(rx, ry, rz, ax, ay, az) {
    const h2 = 0.25 * (rx * rx + ry * ry + rz * rz);
    let real, imagScale;
    if (h2 <= 1e-5) {
      real = 1.0 - h2 * (0.5 - h2 / 24.0);
      imagScale = 0.5 * (1.0 - h2 * (1.0 / 6.0 - h2 / 120.0));
    } else {
      const h = Math.sqrt(h2);
      real = Math.cos(h);
      imagScale = 0.5 * Math.sin(h) / h;
    }
    let along = imagScale * (rx * ax + ry * ay + rz * az);
    if (real < 0.0) along = -along;
    return 2.0 * Math.atan2(along, Math.abs(real));
  }

  // Mushroom Studio localized face-design controls. Applied in bind space to
  // the original GNM topology; no extra vertices, no exported identity morphs.
  // Smooth compact falloffs avoid a seam in the neck and keep anatomical islands.
  const FACE_DESIGN_LABELS=['Jaw width','Chin length','Cheek fullness','Brow depth','Nose projection','Nose width','Eye spacing','Lip fullness'];
  function appendFaceDesign(solver) {
    const base=solver.numIdentity,J=solver.numControlJoints, V=solver.numVertices;
    const v=solver.templateVertices, jp=solver.templateJoints;
    const skin=new Uint8Array(V),eye=new Uint8Array(V);
    for(const k of decodeB64(solver.raw.skinUvRemap,Uint16Array))skin[k]=1;
    const inner=decodeB64(solver.raw.innerRemap,Uint16Array),regions=decodeB64(solver.raw.innerRegion,Uint8Array);
    for(let i=0;i<inner.length;i++)if(regions[i]>=1&&regions[i]<=3)eye[inner[i]]=1;
    const smooth=(a,b,x)=>{let t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
    const bell=(x,c,r)=>Math.exp(-(((x-c)/r)**2));
    const out=FACE_DESIGN_LABELS.map(()=>({indices:[],deltas:[]}));
    function put(mode,i,x,y,z) {if(Math.max(Math.abs(x),Math.abs(y),Math.abs(z))>1e-7){out[mode].indices.push(i);out[mode].deltas.push(x,y,z)}}
    for(let i=0;i<V;i++){
      const p=i*3,x=v[p],y=v[p+1],z=v[p+2],a=Math.abs(x),sign=x<0?-1:1;
      if(y<1.455)continue;
      const front=smooth(.015,.09,z),neck=smooth(1.455,1.495,y);
      // Jaw width: lower side cheeks and mandibular contour, softly fades at the chin.
      let w=bell(y,1.541,.038)*smooth(.018,.052,a)*smooth(-.025,.063,z)*neck;
      put(0,i,sign*.0068*w,0,0);
      // Chin length: isolated lower central jaw, with a slight forward shift.
      w=bell(y,1.508,.022)*bell(a,0,.045)*smooth(.075,.125,z)*neck;
      put(1,i,0,-.0055*w,.0025*w);
      // Cheek fullness: soft outward volume over the zygomatic area.
      w=bell(y,1.578,.024)*bell(a,.051,.027)*front;
      if(skin[i])put(2,i,sign*.0027*w,0,.0040*w);
      // Brow depth: forehead/orbital ridge above the eye, not the eyeball.
      w=bell(y,1.627,.018)*bell(a,.035,.027)*smooth(.078,.126,z);
      if(skin[i])put(3,i,0,0,.0040*w);
      // Nose: independent bridge/tip projection and alar width.
      if(skin[i]){
        w=bell(y,1.573,.024)*bell(a,0,.020)*smooth(.118,.151,z);
        put(4,i,0,0,.0057*w);
        w=bell(y,1.560,.014)*bell(a,.014,.012)*smooth(.112,.142,z);
        put(5,i,sign*.0033*w,0,0);
      }
      // Eye spacing: translate each full eyeball and nearby orbit together.
      const ji=sign>0?solver.jointMap.left_eye:solver.jointMap.right_eye, q=ji*3;
      const dx=x-jp[q],dy=y-jp[q+1],dz=z-jp[q+2],d=Math.sqrt(dx*dx+dy*dy+dz*dz);
      w=eye[i]?1:1-smooth(.014,.040,d);
      // Keep midline continuous; front lid blend remains full around the globe.
      w*=smooth(.004,.016,a);
      put(6,i,sign*.0030*w,0,0);
      // Lips: soft central vermilion volume, fades toward cheeks and lower nose.
      w=bell(y,1.541,.011)*bell(a,0,.037)*smooth(.123,.143,z);
      if(skin[i])put(7,i,0,0,.0030*w);
    }
    for(const m of out)solver.idSparse.push({indices:Uint16Array.from(m.indices),deltas:Float32Array.from(m.deltas),count:m.indices.length});
    const next=new Float32Array((base+out.length)*J*3);next.set(solver.idJointBasis);
    for(const [name,sign] of [['left_eye',1],['right_eye',-1]])next[(base+6)*J*3+solver.jointMap[name]*3]=sign*.0030;
    solver.idJointBasis=next;solver.numIdentity=base+out.length;
  }

  class GNMBodySolver {
    constructor(raw) {
      this.raw = raw;
      this.numVertices = raw.numVertices;
      this.numControlJoints = raw.numControlJoints;
      this.numDeformationJoints = raw.numDeformationJoints;
      this.numIdentity = raw.numIdentityInteractive;
      this.numExpression = raw.numExpressionInteractive;

      this.templateVertices = decodeB64(raw.templateVertices, Float32Array);
      this.templateJoints = decodeB64(raw.templateJointPositions, Float32Array);
      this.jointParents = Int32Array.from(raw.jointParentIndices);
      this.jointNames = raw.jointNames;
      this.jointMap = {};
      for (let i = 0; i < this.jointNames.length; i++) this.jointMap[this.jointNames[i]] = i;

      this.boneOrientations = decodeB64(raw.boneAlignedOrientations, Float32Array);
      this.rigCtrlIdx = Int32Array.from(raw.rigControlJointIndices);
      this.rigTwistDrv = Int32Array.from(raw.rigTwistDriverIndices);
      this.rigTwistFrac = Float32Array.from(raw.rigTwistFractions);

      this.sparseJ = decodeB64(raw.sparseSkinJoints, Uint8Array);
      this.sparseW = decodeB64(raw.sparseSkinWeights, Float32Array);
      this.visibleTriangles = decodeB64(raw.visibleTriangles, Uint16Array);

      this.idSparse = unpackSparseBasis(raw.identityBasis);
      this.idJointBasis = decodeB64(raw.jointIdentityBasis, Float32Array);
      this.exSparse = unpackSparseBasis(raw.expressionBasis);
      appendFaceDesign(this);

      // Scratch buffers
      this.vBind = new Float32Array(this.numVertices * 3);
      this.vOut = new Float32Array(this.numVertices * 3);
      this.vNorm = new Float32Array(this.numVertices * 3);
      this.jBind = new Float64Array(this.numControlJoints * 3);
      this.rotWorld = new Float64Array(this.numControlJoints * 3);
      this.localR = new Float64Array(this.numControlJoints * 9);
      this.worldR = new Float64Array(this.numControlJoints * 9);
      this.worldT = new Float64Array(this.numControlJoints * 3);
      this.rigR = new Float64Array(this.numDeformationJoints * 9);
      this.rigT = new Float64Array(this.numDeformationJoints * 3);
      this.skinT = new Float64Array(this.numDeformationJoints * 3);
      this.tmpTwistR = new Float64Array(9);
      this.tmpOutR = new Float64Array(9);
    }

    evaluate(identity, expression, rotationsBone, translation) {
      const V = this.numVertices;
      const J = this.numControlJoints;
      const D = this.numDeformationJoints;

      this.vBind.set(this.templateVertices);
      for (let i = 0; i < J * 3; i++) this.jBind[i] = this.templateJoints[i];

      if (identity) {
        const jStride = J * 3;
        for (let k = 0; k < this.numIdentity; k++) {
          const c = identity[k] || 0;
          if (c === 0) continue;
          const comp = this.idSparse[k];
          const idx = comp.indices;
          const del = comp.deltas;
          const cnt = comp.count;
          for (let i = 0; i < cnt; i++) {
            const v3 = idx[i] * 3;
            const d3 = i * 3;
            this.vBind[v3]     += c * del[d3];
            this.vBind[v3 + 1] += c * del[d3 + 1];
            this.vBind[v3 + 2] += c * del[d3 + 2];
          }
          const jbOff = k * jStride;
          for (let i = 0; i < jStride; i++) {
            this.jBind[i] += c * this.idJointBasis[jbOff + i];
          }
        }
      }

      if (expression) {
        for (let k = 0; k < this.numExpression; k++) {
          const c = expression[k];
          if (c === 0) continue;
          const comp = this.exSparse[k];
          const idx = comp.indices;
          const del = comp.deltas;
          const cnt = comp.count;
          for (let i = 0; i < cnt; i++) {
            const v3 = idx[i] * 3;
            const d3 = i * 3;
            this.vBind[v3]     += c * del[d3];
            this.vBind[v3 + 1] += c * del[d3 + 1];
            this.vBind[v3 + 2] += c * del[d3 + 2];
          }
        }
      }

      let hasPose = false;
      if (rotationsBone) {
        for (let i = 0; i < J * 3; i++) {
          if (rotationsBone[i] !== 0) { hasPose = true; break; }
        }
      }
      if (!hasPose && translation) {
        if (translation[0] !== 0 || translation[1] !== 0 || translation[2] !== 0) hasPose = true;
      }
      if (!hasPose) {
        this.vOut.set(this.vBind);
        return this.vOut;
      }

      // Convert bone-aligned rotations to world-aligned: r_world = B @ r_bone
      const B = this.boneOrientations;
      if (rotationsBone) {
        for (let j = 0; j < J; j++) {
          const r3 = j * 3;
          const b9 = j * 9;
          const bx = rotationsBone[r3], by = rotationsBone[r3 + 1], bz = rotationsBone[r3 + 2];
          const wx = B[b9]     * bx + B[b9 + 1] * by + B[b9 + 2] * bz;
          const wy = B[b9 + 3] * bx + B[b9 + 4] * by + B[b9 + 5] * bz;
          const wz = B[b9 + 6] * bx + B[b9 + 7] * by + B[b9 + 8] * bz;
          this.rotWorld[r3] = wx;
          this.rotWorld[r3 + 1] = wy;
          this.rotWorld[r3 + 2] = wz;
          axisAngleToRotMat(wx, wy, wz, this.localR, b9);
        }
      } else {
        this.rotWorld.fill(0);
        for (let j = 0; j < J; j++) axisAngleToRotMat(0, 0, 0, this.localR, j * 9);
      }

      // Forward kinematics over 64 control joints
      for (let k = 0; k < 9; k++) this.worldR[k] = this.localR[k];
      const tx = translation ? translation[0] : 0;
      const ty = translation ? translation[1] : 0;
      const tz = translation ? translation[2] : 0;
      this.worldT[0] = this.jBind[0] + tx;
      this.worldT[1] = this.jBind[1] + ty;
      this.worldT[2] = this.jBind[2] + tz;

      for (let j = 1; j < J; j++) {
        const p = this.jointParents[j];
        const j9 = j * 9, p9 = p * 9;
        const j3 = j * 3, p3 = p * 3;
        mat3Mul(this.worldR, p9, this.localR, j9, this.worldR, j9);
        const dx = this.jBind[j3] - this.jBind[p3];
        const dy = this.jBind[j3 + 1] - this.jBind[p3 + 1];
        const dz = this.jBind[j3 + 2] - this.jBind[p3 + 2];
        this.worldT[j3]     = this.worldT[p3]     + this.worldR[p9]     * dx + this.worldR[p9 + 1] * dy + this.worldR[p9 + 2] * dz;
        this.worldT[j3 + 1] = this.worldT[p3 + 1] + this.worldR[p9 + 3] * dx + this.worldR[p9 + 4] * dy + this.worldR[p9 + 5] * dz;
        this.worldT[j3 + 2] = this.worldT[p3 + 2] + this.worldR[p9 + 6] * dx + this.worldR[p9 + 7] * dy + this.worldR[p9 + 8] * dz;
      }

      // Build 88 deformation joint transforms (with swing-twist!)
      for (let d = 0; d < D; d++) {
        const c = this.rigCtrlIdx[d];
        const c9 = c * 9, c3 = c * 3;
        const d9 = d * 9, d3 = d * 3;
        const drv = this.rigTwistDrv[d];
        if (drv !== -1) {
          const ax = B[c9 + 2], ay = B[c9 + 5], az = B[c9 + 8];
          const dr3 = drv * 3;
          const twAng = twistAngle(
            this.rotWorld[dr3], this.rotWorld[dr3 + 1], this.rotWorld[dr3 + 2],
            ax, ay, az
          );
          const scale = this.rigTwistFrac[d] - (drv === c ? 1.0 : 0.0);
          const ang = scale * twAng;
          axisAngleToRotMat(ax * ang, ay * ang, az * ang, this.tmpTwistR, 0);
          mat3Mul(this.worldR, c9, this.tmpTwistR, 0, this.rigR, d9);
        } else {
          for (let k = 0; k < 9; k++) this.rigR[d9 + k] = this.worldR[c9 + k];
        }
        const jx = this.jBind[c3], jy = this.jBind[c3 + 1], jz = this.jBind[c3 + 2];
        this.skinT[d3]     = this.worldT[c3]     - (this.rigR[d9]     * jx + this.rigR[d9 + 1] * jy + this.rigR[d9 + 2] * jz);
        this.skinT[d3 + 1] = this.worldT[c3 + 1] - (this.rigR[d9 + 3] * jx + this.rigR[d9 + 4] * jy + this.rigR[d9 + 5] * jz);
        this.skinT[d3 + 2] = this.worldT[c3 + 2] - (this.rigR[d9 + 6] * jx + this.rigR[d9 + 7] * jy + this.rigR[d9 + 8] * jz);
      }

      // Exact K=5 sparse LBS over 88 deformation joints
      const sj = this.sparseJ;
      const sw = this.sparseW;
      const rigR = this.rigR;
      const skinT = this.skinT;
      const vb = this.vBind;
      const vo = this.vOut;
      for (let v = 0; v < V; v++) {
        const v3 = v * 3;
        const v5 = v * 5;
        const vx = vb[v3], vy = vb[v3 + 1], vz = vb[v3 + 2];
        let ox = 0, oy = 0, oz = 0;
        for (let k = 0; k < 5; k++) {
          const w = sw[v5 + k];
          if (w === 0) break;
          const d = sj[v5 + k];
          const d9 = d * 9, d3 = d * 3;
          ox += w * (rigR[d9]     * vx + rigR[d9 + 1] * vy + rigR[d9 + 2] * vz + skinT[d3]);
          oy += w * (rigR[d9 + 3] * vx + rigR[d9 + 4] * vy + rigR[d9 + 5] * vz + skinT[d3 + 1]);
          oz += w * (rigR[d9 + 6] * vx + rigR[d9 + 7] * vy + rigR[d9 + 8] * vz + skinT[d3 + 2]);
        }
        vo[v3] = ox;
        vo[v3 + 1] = oy;
        vo[v3 + 2] = oz;
      }
      return vo;
    }

    computeNormals() {
      const n = this.vNorm;
      const v = this.vOut;
      const tris = this.visibleTriangles;
      n.fill(0);
      for (let i = 0; i < tris.length; i += 3) {
        const a = tris[i] * 3, b = tris[i + 1] * 3, c = tris[i + 2] * 3;
        const ax = v[a], ay = v[a + 1], az = v[a + 2];
        const e1x = v[b] - ax, e1y = v[b + 1] - ay, e1z = v[b + 2] - az;
        const e2x = v[c] - ax, e2y = v[c + 1] - ay, e2z = v[c + 2] - az;
        const nx = e1y * e2z - e1z * e2y;
        const ny = e1z * e2x - e1x * e2z;
        const nz = e1x * e2y - e1y * e2x;
        n[a] += nx; n[a + 1] += ny; n[a + 2] += nz;
        n[b] += nx; n[b + 1] += ny; n[b + 2] += nz;
        n[c] += nx; n[c + 1] += ny; n[c + 2] += nz;
      }
      for (let i = 0; i < this.numVertices; i++) {
        const o = i * 3;
        const nx = n[o], ny = n[o + 1], nz = n[o + 2];
        const len = Math.hypot(nx, ny, nz);
        if (len > 1e-12) {
          const inv = 1.0 / len;
          n[o] = nx * inv; n[o + 1] = ny * inv; n[o + 2] = nz * inv;
        } else {
          n[o] = 0; n[o + 1] = 1; n[o + 2] = 0;
        }
      }
      return n;
    }
  }

  // ---------------------------------------------------------------------------
  // Scoped CSS (matching GNM Face academic polish)
  // ---------------------------------------------------------------------------
  const STYLE_ID = 'gnm-body-sec4-styles';
  function injectStyles() {
    if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
.gb4-root {
  --w-bg: #ffffff;
  --w-muted: #f4f6fa;
  --w-border: rgba(15, 23, 42, 0.09);
  --w-ink: #0f172a;
  --w-sub: #475569;
  --w-faint: #64748b;
  --w-accent: #1a56db;
  --w-accent-soft: rgba(37, 99, 235, 0.08);
  --w-vp-bg: radial-gradient(circle at 50% 42%, #f7faff 0%, #e4ecf6 100%);
  font-family: var(--font-sans, "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
  color: var(--w-ink);
  background: var(--w-bg);
  border: 1px solid var(--w-border);
  border-radius: var(--radius-2xl, 24px);
  box-shadow: var(--shadow-card, 0 4px 20px rgba(15, 23, 42, 0.05), 0 1px 3px rgba(15, 23, 42, 0.04));
  overflow: hidden;
  display: grid;
  grid-template-columns: minmax(0, 1.32fr) minmax(340px, 0.98fr);
  min-height: 660px;
}
@media (max-width: 960px) {
  .gb4-root { grid-template-columns: 1fr; min-height: auto; }
  .gb4-vp { min-height: 500px; }
  .gb4-panel { border-left: none !important; border-top: 1px solid var(--w-border); max-height: 540px; }
}
.gb4-vp {
  position: relative;
  display: flex;
  flex-direction: column;
  background: var(--w-vp-bg);
  min-height: 660px;
  user-select: none;
}
.gb4-canvas-wrap {
  position: relative;
  flex: 1 1 auto;
  width: 100%;
  min-height: 480px;
  cursor: grab;
  overflow: hidden;
}
.gb4-canvas-wrap:active { cursor: grabbing; }
.gb4-canvas-wrap canvas { display: block; width: 100% !important; height: 100% !important; outline: none; }
.gb4-hud-top {
  position: absolute; top: 12px; left: 12px; right: 12px;
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
  gap: 8px; pointer-events: none; z-index: 5;
}
.gb4-hud-group {
  display: inline-flex; align-items: center; gap: 2px; padding: 3px;
  background: rgba(255,255,255,0.88); border: 1px solid rgba(15,23,42,0.10);
  border-radius: 9px; backdrop-filter: blur(10px); pointer-events: auto;
  box-shadow: 0 3px 10px rgba(15,23,42,0.06);
}
.gb4-hud-bottom {
  position: absolute; bottom: 12px; left: 12px; right: 12px;
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
  gap: 8px; pointer-events: none; z-index: 5;
}
.gb4-pill {
  appearance: none; border: 1px solid transparent; background: transparent;
  color: var(--w-sub); font-family: inherit; font-size: 11.5px; font-weight: 550;
  padding: 5px 9px; border-radius: 6px; cursor: pointer; white-space: nowrap;
  transition: background 0.14s ease, color 0.14s ease;
}
.gb4-pill:hover { color: var(--w-ink); background: var(--w-accent-soft); }
.gb4-pill.is-active { background: var(--w-accent); color: #ffffff; font-weight: 650; }
.gb4-divider { width: 1px; height: 15px; background: var(--w-border); margin: 0 2px; }
.gb4-panel {
  display: flex; flex-direction: column;
  background: var(--w-bg); border-left: 1px solid var(--w-border);
  max-height: 680px;
}
.gb4-tabs {
  display: grid; grid-template-columns: repeat(6, 1fr); gap: 3px;
  padding: 9px 10px 8px; background: var(--w-muted); border-bottom: 1px solid var(--w-border);
}
.gb4-tab {
  appearance: none; border: 1px solid transparent; background: transparent;
  color: var(--w-sub); font-family: inherit; font-size: 11.5px; font-weight: 600;
  padding: 7px 3px; border-radius: 7px; cursor: pointer; text-align: center;
  transition: all 0.14s ease;
}
.gb4-tab:hover { color: var(--w-ink); background: var(--w-accent-soft); }
.gb4-tab.is-active {
  background: #ffffff; color: var(--w-accent); border-color: var(--w-border);
  box-shadow: 0 2px 5px rgba(15,23,42,0.06);
}
.gb4-body { flex: 1 1 auto; overflow-y: auto; padding: 12px 14px 18px; }
.gb4-pane { display: none; }
.gb4-pane.is-active { display: block; }
.gb4-pane-head {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  margin-bottom: 10px;
}
.gb4-pane-desc { font-size: 12px; color: var(--w-faint); margin: 0; line-height: 1.45; }
.gb4-mini-btn {
  appearance: none; border: 1px solid var(--w-border); background: var(--w-muted);
  color: var(--w-sub); font-size: 11px; font-weight: 600; padding: 4px 8px;
  border-radius: 6px; cursor: pointer; white-space: nowrap; flex-shrink: 0;
}
.gb4-mini-btn:hover { border-color: var(--w-accent); color: var(--w-accent); background: var(--w-accent-soft); }
.gb4-group {
  border: 1px solid var(--w-border); border-radius: 10px;
  padding: 10px 12px; margin-bottom: 11px; background: #fbfcfe;
}
.gb4-group-head {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 8px; gap: 8px;
}
.gb4-group-title { font-size: 12px; font-weight: 700; color: var(--w-ink); margin: 0; }
.gb4-badge {
  font-size: 10px; font-family: var(--font-mono, monospace); font-weight: 600;
  color: var(--w-accent); background: var(--w-accent-soft);
  padding: 2px 6px; border-radius: 99px;
}
.gb4-row { display: grid; grid-template-columns: 118px 1fr 44px; align-items: center; gap: 8px; margin-bottom: 6px; }
.gb4-row:last-child { margin-bottom: 0; }
.gb4-lbl { font-size: 11.5px; color: var(--w-sub); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.gb4-val {
  font-family: var(--font-mono, monospace); font-size: 11px; color: var(--w-ink);
  text-align: right; font-variant-numeric: tabular-nums;
}
.gb4-slider {
  -webkit-appearance: none; appearance: none; width: 100%; height: 4px;
  border-radius: 99px; background: #d5dfec; outline: none; cursor: pointer;
}
.gb4-slider::-webkit-slider-thumb {
  -webkit-appearance: none; width: 13px; height: 13px; border-radius: 50%;
  background: var(--w-accent); border: 2px solid #ffffff;
  box-shadow: 0 1px 4px rgba(15,23,42,0.28); cursor: pointer;
}
.gb4-check-row {
  display: flex; align-items: center; gap: 6px; font-size: 11.5px;
  color: var(--w-sub); margin-bottom: 8px; cursor: pointer;
}
.gb4-loading {
  position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
  font-size: 13px; color: var(--w-sub); background: var(--w-vp-bg); z-index: 10;
}
`;
    document.head.appendChild(style);
  }

  const CAM_PRESETS = {
    full: { pos: [0.0, 0.9, 4.7], target: [0.0, 0.9, 0.02] },
    side: { pos: [4.7, 0.9, 0.0], target: [0.0, 0.9, 0.02] },
    back: { pos: [0.0, 0.9, -4.7], target: [0.0, 0.9, 0.02] },
    head: { pos: [0.09, 1.59, 0.88], target: [0.0, 1.56, 0.06] },
    hand: { pos: [1.02, 1.32, 0.28], target: [0.60, 0.955, 0.065] },
  };

  // Pose slider definitions (bone-aligned degrees mapped to joint + axis)
  const POSE_GROUPS = [
    {
      title: 'Torso & Head',
      badge: 'Bone-aligned',
      items: [
        { key: 'spine_yaw', label: 'Torso Twist', joints: [['spine_1', 2, 0.35], ['spine_2', 2, 0.35], ['spine_3', 2, 0.30]], min: -45, max: 45 },
        { key: 'spine_pitch', label: 'Torso Bend', joints: [['spine_1', 1, 0.35], ['spine_2', 1, 0.35], ['spine_3', 1, 0.30]], min: -25, max: 35 },
        { key: 'head_yaw', label: 'Head Yaw', joints: [['neck', 2, 0.40], ['head', 2, 0.60]], min: -60, max: 60 },
        { key: 'head_pitch', label: 'Head Pitch', joints: [['neck', 1, 0.35], ['head', 1, 0.65]], min: -35, max: 35 },
        { key: 'head_roll', label: 'Head Tilt', joints: [['neck', 0, 0.35], ['head', 0, 0.65]], min: -30, max: 30 },
      ],
    },
    {
      title: 'Arms & Forearm Twist (88-Joint Rig)',
      badge: 'Swing-Twist',
      items: [
        { key: 'l_arm_lift', label: 'L Arm Raise', joints: [['left_shoulder', 0, -0.15], ['left_arm', 0, -0.85]], min: -45, max: 95 },
        { key: 'l_arm_fwd', label: 'L Arm Forward', joints: [['left_arm', 1, 1.0]], min: -35, max: 85 },
        { key: 'l_elbow', label: 'L Elbow Flex', joints: [['left_elbow', 1, 1.0]], min: 0, max: 130 },
        { key: 'l_forearm_tw', label: 'L Forearm Twist', joints: [['left_hand', 2, 1.0]], min: -85, max: 85 },
        { key: 'r_arm_lift', label: 'R Arm Raise', joints: [['right_shoulder', 0, -0.15], ['right_arm', 0, -0.85]], min: -45, max: 95 },
        { key: 'r_arm_fwd', label: 'R Arm Forward', joints: [['right_arm', 1, 1.0]], min: -35, max: 85 },
        { key: 'r_elbow', label: 'R Elbow Flex', joints: [['right_elbow', 1, 1.0]], min: 0, max: 130 },
        { key: 'r_forearm_tw', label: 'R Forearm Twist', joints: [['right_hand', 2, 1.0]], min: -85, max: 85 },
      ],
    },
    {
      title: 'Hands & Legs',
      badge: 'Fingers + Lower',
      items: [
        {
          key: 'l_grip', label: 'L Finger Curl',
          joints: ['index', 'middle', 'ring', 'pinky'].flatMap((f) => [1, 2, 3].map((s) => [`left_hand_${f}_${s}`, 1, 1.0])),
          min: -10, max: 75,
        },
        {
          key: 'r_grip', label: 'R Finger Curl',
          joints: ['index', 'middle', 'ring', 'pinky'].flatMap((f) => [1, 2, 3].map((s) => [`right_hand_${f}_${s}`, 1, 1.0])),
          min: -10, max: 75,
        },
        { key: 'l_hip', label: 'L Hip Flex', joints: [['left_leg', 1, -1.0]], min: -30, max: 75 },
        { key: 'l_knee', label: 'L Knee Flex', joints: [['left_knee', 1, 1.0]], min: 0, max: 115 },
        { key: 'r_hip', label: 'R Hip Flex', joints: [['right_leg', 1, -1.0]], min: -30, max: 75 },
        { key: 'r_knee', label: 'R Knee Flex', joints: [['right_knee', 1, 1.0]], min: 0, max: 115 },
      ],
    },
  ];

  const POSE_PRESETS = {
    apose: {},
    tpose: { l_arm_lift: 46, r_arm_lift: 46 },
    wave: { spine_yaw: 12, head_yaw: -14, l_arm_lift: 74, l_arm_fwd: 18, l_elbow: 88, l_forearm_tw: 35, r_arm_lift: -24, r_elbow: 24, r_grip: 28, l_hip: 8, l_knee: 10 },
    stride: { spine_yaw: -14, head_yaw: 10, l_arm_lift: -26, l_arm_fwd: 32, l_elbow: 45, r_arm_lift: -26, r_arm_fwd: -22, r_elbow: 28, l_hip: -18, l_knee: 24, r_hip: 28, r_knee: 34, l_grip: 24, r_grip: 24 },
  };

  function mount(container, options) {
    const opts = options || {};
    const THREE = opts.THREE || root.THREE;
    const rawData = opts.modelData || root.GNM_BODY_DATA;
    const edgeflowUrl = opts.edgeflowUrl || './assets/model/edgeflow_body_4k.png';
    if (!container || !THREE || !rawData) return null;

    injectStyles();
    const solver = new GNMBodySolver(rawData);
    // Catch a stale media bundle before offering controls that do nothing.
    for (const group of POSE_GROUPS) {
      for (const item of group.items) {
        for (const [name] of item.joints) {
          if (solver.jointMap[name] === undefined) {
            throw new Error(`GNM Body data is missing pose joint: ${name}`);
          }
        }
      }
    }

    const rootEl = document.createElement('div');
    rootEl.className = 'gb4-root';
    container.innerHTML = '';
    container.appendChild(rootEl);

    const vpCol = document.createElement('div');
    vpCol.className = 'gb4-vp';
    rootEl.appendChild(vpCol);

    const canvasWrap = document.createElement('div');
    canvasWrap.className = 'gb4-canvas-wrap';
    vpCol.appendChild(canvasWrap);

    const loadingEl = document.createElement('div');
    loadingEl.className = 'gb4-loading';
    loadingEl.textContent = 'Initializing GNM Body WebGL viewer…';
    canvasWrap.appendChild(loadingEl);

    // State
    const state = {
      identity: new Float32Array(solver.numIdentity),
      expression: new Float32Array(solver.numExpression),
      poseVals: {},
      rotationsBone: new Float32Array(solver.numControlJoints * 3),
      translation: new Float32Array(3),
      mirrorEyes: true,
      shadingMode: 'smooth',
      camPreset: 'full',
      activeTab: 'skeleton',
    };

    // Three.js scene
    const width0 = canvasWrap.clientWidth || 680;
    const height0 = canvasWrap.clientHeight || 640;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, width0 / height0, 0.02, 25.0);
    camera.position.set(...CAM_PRESETS.full.pos);

    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (_) { renderer = new root.MushroomSoftRenderer(); }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width0, height0, false);
    if (THREE.sRGBEncoding !== undefined) renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    canvasWrap.appendChild(renderer.domElement);

    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAM_PRESETS.full.target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.09;
    controls.minDistance = 0.28;
    controls.maxDistance = 12;
    controls.update();

    // Sculpted 3-point studio lighting (matching studio renders!)
    scene.add(new THREE.HemisphereLight(0xf8fbff, 0x94a3b8, 0.48));
    const keyLight = new THREE.DirectionalLight(0xfffaf2, 1.15);
    keyLight.position.set(1.6, 2.4, 2.4);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.34);
    fillLight.position.set(-2.0, 0.9, 1.4);
    scene.add(fillLight);
    const rimLight = new THREE.DirectionalLight(0xe0f2fe, 0.62);
    rimLight.position.set(-0.9, 2.0, -2.2);
    scene.add(rimLight);

    // Unpack render buffers
    const skinUvTris = decodeB64(rawData.skinUvTriangles, Uint16Array);
    const skinUvRemap = decodeB64(rawData.skinUvRemap, Uint16Array);
    const skinUvCoords = decodeB64(rawData.skinUvCoords, Float32Array);
    const innerTris = decodeB64(rawData.innerTriangles, Uint16Array);
    const innerRemap = decodeB64(rawData.innerRemap, Uint16Array);
    const innerRegion = decodeB64(rawData.innerRegion, Uint8Array);

    const numSkinV = rawData.numSkinUvVertices;
    const numInnerV = rawData.numInnerVertices;
    const skinPos = new Float32Array(numSkinV * 3);
    const skinNorm = new Float32Array(numSkinV * 3);
    const innerPos = new Float32Array(numInnerV * 3);
    const innerNorm = new Float32Array(numInnerV * 3);

    const REGION_RGB = {
      0: [215, 215, 215], 1: [242, 242, 240], 2: [64, 102, 138], 3: [18, 20, 24],
      4: [238, 234, 224], 5: [204, 126, 134], 6: [192, 108, 118], 7: [74, 38, 42],
    };
    const innerColors = new Float32Array(numInnerV * 3);
    for (let i = 0; i < numInnerV; i++) {
      const rgb = REGION_RGB[innerRegion[i]] || REGION_RGB[0];
      innerColors[i * 3] = srgbToLinear(rgb[0] / 255);
      innerColors[i * 3 + 1] = srgbToLinear(rgb[1] / 255);
      innerColors[i * 3 + 2] = srgbToLinear(rgb[2] / 255);
    }

    const skinPosAttr = new THREE.BufferAttribute(skinPos, 3);
    skinPosAttr.setUsage(THREE.DynamicDrawUsage);
    const skinNormAttr = new THREE.BufferAttribute(skinNorm, 3);
    skinNormAttr.setUsage(THREE.DynamicDrawUsage);
    const skinGeo = new THREE.BufferGeometry();
    skinGeo.setAttribute('position', skinPosAttr);
    skinGeo.setAttribute('normal', skinNormAttr);
    skinGeo.setAttribute('uv', new THREE.BufferAttribute(skinUvCoords, 2));
    skinGeo.setIndex(new THREE.BufferAttribute(skinUvTris, 1));

    const innerPosAttr = new THREE.BufferAttribute(innerPos, 3);
    innerPosAttr.setUsage(THREE.DynamicDrawUsage);
    const innerNormAttr = new THREE.BufferAttribute(innerNorm, 3);
    innerNormAttr.setUsage(THREE.DynamicDrawUsage);
    const innerGeo = new THREE.BufferGeometry();
    innerGeo.setAttribute('position', innerPosAttr);
    innerGeo.setAttribute('normal', innerNormAttr);
    innerGeo.setAttribute('color', new THREE.BufferAttribute(innerColors, 3));
    innerGeo.setIndex(new THREE.BufferAttribute(innerTris, 1));

    const gnmBlue = new THREE.Color('#b5b9bc').convertSRGBToLinear();
    const skinMat = new THREE.MeshStandardMaterial({
      color: gnmBlue,
      roughness: 0.62,
      metalness: 0.03,
      side: THREE.FrontSide,
    });
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: 0.28,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x0b2540,
      wireframe: true,
      transparent: true,
      opacity: 0.26,
    });

    const skinMesh = new THREE.Mesh(skinGeo, skinMat);
    skinMesh.frustumCulled = false;
    scene.add(skinMesh);
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    innerMesh.frustumCulled = false;
    scene.add(innerMesh);
    const skinWire = new THREE.Mesh(skinGeo, wireMat);
    skinWire.visible = false;
    skinWire.frustumCulled = false;
    scene.add(skinWire);

    let edgeflowTexture = null;
    let needsRender = true;
    const texLoader = new THREE.TextureLoader();
    if (opts.edgeflowUrl) texLoader.load(edgeflowUrl, (tex) => {
      if (THREE.sRGBEncoding !== undefined) tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
      tex.flipY = true;
      edgeflowTexture = tex;
      if (state.shadingMode === 'edgeflow') {
        skinMat.map = tex;
        skinMat.needsUpdate = true;
      }
      needsRender = true;
    });

    function syncPoseRotations() {
      state.rotationsBone.fill(0);
      const DEG = Math.PI / 180;
      for (const grp of POSE_GROUPS) {
        for (const item of grp.items) {
          const deg = state.poseVals[item.key] || 0;
          if (deg === 0) continue;
          const rad = deg * DEG;
          for (const [jName, axis, weight] of item.joints) {
            const ji = solver.jointMap[jName];
            state.rotationsBone[ji * 3 + axis] += rad * weight;
          }
        }
      }
    }

    let dirtyMesh = true;
    function updateMeshNow() {
      syncPoseRotations();
      const verts = solver.evaluate(state.identity, state.expression, state.rotationsBone, state.translation);
      const norms = solver.computeNormals();
      for (let i = 0; i < numSkinV; i++) {
        const s = skinUvRemap[i] * 3;
        const d = i * 3;
        skinPos[d] = verts[s]; skinPos[d + 1] = verts[s + 1]; skinPos[d + 2] = verts[s + 2];
        skinNorm[d] = norms[s]; skinNorm[d + 1] = norms[s + 1]; skinNorm[d + 2] = norms[s + 2];
      }
      for (let i = 0; i < numInnerV; i++) {
        const s = innerRemap[i] * 3;
        const d = i * 3;
        innerPos[d] = verts[s]; innerPos[d + 1] = verts[s + 1]; innerPos[d + 2] = verts[s + 2];
        innerNorm[d] = norms[s]; innerNorm[d + 1] = norms[s + 1]; innerNorm[d + 2] = norms[s + 2];
      }
      skinPosAttr.needsUpdate = true;
      skinNormAttr.needsUpdate = true;
      innerPosAttr.needsUpdate = true;
      innerNormAttr.needsUpdate = true;
      dirtyMesh = false;
      needsRender = true;
      followFocusedPart();
    }

    // Smooth camera lerp animation
    let camAnim = null;
    const camBtns = {};
    let fitAuto=true,focusCenter=null,fitReady=false;
    const partHead=[],partHand=[],allParts=[];
    // Select template indices once; their deformed positions are resolved every
    // time the model is edited, including body proportions and articulated pose.
    const handBone=solver.jointMap.left_hand;
    for(let i=0;i<solver.numVertices;i++){
      allParts.push(i);
      const x=solver.templateVertices[i*3],y=solver.templateVertices[i*3+1];
      if(y>=1.485&&Math.abs(x)<.125)partHead.push(i);
      let w=0;
      for(let k=0;k<5;k++){const b=solver.rigCtrlIdx[solver.sparseJ[i*5+k]];if(b===handBone||(b>handBone&&b<=55))w+=solver.sparseW[i*5+k]}
      if(w>.35)partHand.push(i);
    }
    const dirs={full:[0,0,1],side:[1,0,0],back:[0,0,-1],head:[.06,.015,1],hand:[.36,.10,1]};
    function fitView(key,dirInput){
      const indices=key==='head'?partHead:key==='hand'?partHand:allParts;
      const src=solver.vOut, lo=new THREE.Vector3(Infinity,Infinity,Infinity),hi=new THREE.Vector3(-Infinity,-Infinity,-Infinity);
      for(const i of indices){const q=i*3;lo.x=Math.min(lo.x,src[q]);lo.y=Math.min(lo.y,src[q+1]);lo.z=Math.min(lo.z,src[q+2]);hi.x=Math.max(hi.x,src[q]);hi.y=Math.max(hi.y,src[q+1]);hi.z=Math.max(hi.z,src[q+2])}
      const center=lo.clone().add(hi).multiplyScalar(.5);
      let defaultDir=new THREE.Vector3(...dirs[key]);
      if(key==='hand'&&!dirInput){
        // Face the actual palm plane (rather than looking at stacked fingers
        // edge-on), based on wrist and finger joints in the current pose.
        const jointPositions=state.rotationsBone.some(v=>Math.abs(v)>1e-9)?solver.worldT:solver.jBind;
        const jp=n=>{const i=solver.jointMap[n]*3;return new THREE.Vector3(jointPositions[i],jointPositions[i+1],jointPositions[i+2])};
        const along=jp('left_hand_middle_2').sub(jp('left_hand')),across=jp('left_hand_index_1').sub(jp('left_hand_pinky_1'));
        const normal=along.cross(across);
        if(normal.lengthSq()>1e-9){normal.normalize();if(normal.z<0)normal.negate();defaultDir=normal}
      }
      const dir=(dirInput?dirInput.clone():defaultDir).normalize();
      let right=new THREE.Vector3(0,1,0).cross(dir);if(right.lengthSq()<1e-6)right.set(1,0,0);right.normalize();
      const up=dir.clone().cross(right).normalize();
      const tan=Math.tan(camera.fov*Math.PI/360),margin=(key==='head'||key==='hand') ? .78 : .82;
      const hx=Math.max(.001,tan*camera.aspect*margin),hy=tan*margin;
      let distance=.28;
      for(const i of indices){const q=i*3,dx=src[q]-center.x,dy=src[q+1]-center.y,dz=src[q+2]-center.z;
        const depth=dx*dir.x+dy*dir.y+dz*dir.z,px=Math.abs(dx*right.x+dy*right.y+dz*right.z),py=Math.abs(dx*up.x+dy*up.y+dz*up.z);
        distance=Math.max(distance,depth+Math.max(px/hx,py/hy)+.015);
      }
      return {center,position:center.clone().addScaledVector(dir,Math.min(controls.maxDistance,distance)),distance};
    }
    function followFocusedPart(){
      if(!fitReady)return;
      const key=state.camPreset;
      const dir=camera.position.clone().sub(controls.target);
      const f=fitView(key,fitAuto?null:dir);
      if(fitAuto){camAnim=null;camera.position.copy(f.position);controls.target.copy(f.center);controls.update()}
      else if(focusCenter){const shift=f.center.clone().sub(focusCenter);camera.position.add(shift);controls.target.add(shift);controls.update()}
      focusCenter=f.center.clone();needsRender=true;
    }
    function focusCamera(key, instant) {
      if(!dirs[key])return;
      if(dirtyMesh)updateMeshNow();
      state.camPreset=key;fitAuto=true;fitReady=true;
      controls.enablePan=!(key==='head'||key==='hand');
      Object.keys(camBtns).forEach(k=>camBtns[k].classList.toggle('is-active',k===key));
      const f=fitView(key);focusCenter=f.center.clone();
      if(instant){camera.position.copy(f.position);controls.target.copy(f.center);controls.update();camAnim=null;needsRender=true}
      else camAnim={t0:performance.now(),dur:320,p0:camera.position.clone(),t0Vec:controls.target.clone(),p1:f.position,t1Vec:f.center};
      needsRender=true;
    }

    // Top HUD
    const hudTop = document.createElement('div');
    hudTop.className = 'gb4-hud-top';
    vpCol.appendChild(hudTop);

    const camGroup = document.createElement('div');
    camGroup.className = 'gb4-hud-group';
    [['full', 'Front'], ['side', 'Side'], ['back', 'Back'], ['head', 'Face'], ['hand', 'Hand']].forEach(([k, lbl]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'gb4-pill' + (k === 'full' ? ' is-active' : '');
      b.textContent = lbl;
      b.addEventListener('click', () => focusCamera(k, false));
      camGroup.appendChild(b);
      camBtns[k] = b;
    });
    hudTop.appendChild(camGroup);

    const shadeGroup = document.createElement('div');
    shadeGroup.className = 'gb4-hud-group';
    const shadeBtns = {};
    [['smooth', 'Clay'], ['wireframe', 'Wire']].forEach(([m, lbl]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'gb4-pill' + (m === 'smooth' ? ' is-active' : '');
      b.textContent = lbl;
      b.addEventListener('click', () => {
        state.shadingMode = m;
        Object.keys(shadeBtns).forEach((k) => shadeBtns[k].classList.toggle('is-active', k === m));
        skinMat.map = m === 'edgeflow' ? edgeflowTexture : null;
        skinMat.needsUpdate = true;
        skinWire.visible = m === 'wireframe';
        needsRender = true;
      });
      shadeGroup.appendChild(b);
      shadeBtns[m] = b;
    });
    hudTop.appendChild(shadeGroup);
    if(renderer.domElement.dataset.renderer==='software' && shadeBtns.wireframe){shadeBtns.wireframe.disabled=true; shadeBtns.wireframe.title='Wire requires WebGL';}

    // Bottom HUD (Actions + Pose Presets)
    const hudBot = document.createElement('div');
    hudBot.className = 'gb4-hud-bottom';
    vpCol.appendChild(hudBot);

    const actGroup = document.createElement('div');
    actGroup.className = 'gb4-hud-group';
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button'; resetBtn.className = 'gb4-pill'; resetBtn.textContent = 'Reset All';
    resetBtn.addEventListener('click', () => resetAll());
    const randBtn = document.createElement('button');
    randBtn.type = 'button'; randBtn.className = 'gb4-pill'; randBtn.textContent = 'Randomize';
    randBtn.addEventListener('click', () => randomizeActive());
    actGroup.appendChild(resetBtn);
    actGroup.appendChild(randBtn);
    hudBot.appendChild(actGroup);

    const posePresetGroup = document.createElement('div');
    posePresetGroup.className = 'gb4-hud-group';
    [['apose', 'A-Pose'], ['tpose', 'T-Pose'], ['wave', 'Wave'], ['stride', 'Stride']].forEach(([pk, lbl]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'gb4-pill'; b.textContent = lbl;
      b.addEventListener('click', () => applyPosePreset(pk));
      posePresetGroup.appendChild(b);
    });
    hudBot.appendChild(posePresetGroup);

    // Right Control Panel
    const panel = document.createElement('div');
    panel.className = 'gb4-panel';
    rootEl.appendChild(panel);

    const tabBar = document.createElement('div');
    tabBar.className = 'gb4-tabs';
    panel.appendChild(tabBar);

    const body = document.createElement('div');
    body.className = 'gb4-body';
    panel.appendChild(body);

    const sliderRefs = []; // { input, valEl, fmt, getter, setter, tab }
    const tabBtns = {};
    const panes = {};

    function addSlider(parent, cfg) {
      const row = document.createElement('div');
      row.className = 'gb4-row';
      const lbl = document.createElement('label');
      lbl.className = 'gb4-lbl';
      lbl.textContent = cfg.label;
      lbl.title = cfg.title || cfg.label;
      const inp = document.createElement('input');
      inp.type = 'range';
      inp.className = 'gb4-slider';
      inp.min = String(cfg.min);
      inp.max = String(cfg.max);
      inp.step = String(cfg.step || 0.01);
      inp.setAttribute('aria-label',cfg.label); inp.dataset.key=cfg.key;
      inp.value = '0';
      const val = document.createElement('span');
      val.className = 'gb4-val';
      const fmt = cfg.unit === '°'
        ? (x) => (x > 0 ? '+' : '') + Math.round(x) + '°'
        : (x) => (x >= 0 ? '+' : '') + x.toFixed(2) + (cfg.unit==='design'?'':'σ');
      val.textContent = fmt(0);
      inp.addEventListener('input', () => {
        const v = parseFloat(inp.value);
        val.textContent = fmt(v);
        cfg.onChange(v);
        dirtyMesh = true;
      });
      row.appendChild(lbl);
      row.appendChild(inp);
      row.appendChild(val);
      parent.appendChild(row);
      const ref = { input: inp, valEl: val, fmt: fmt, onChange: cfg.onChange, tab: cfg.tab, key: cfg.key };
      sliderRefs.push(ref);
      return ref;
    }

    function syncAllSliders(valsMap) {
      for (const r of sliderRefs) {
        if (valsMap && r.key && Object.prototype.hasOwnProperty.call(valsMap, r.key)) {
          const v = valsMap[r.key];
          r.input.value = String(v);
          r.valEl.textContent = r.fmt(v);
        }
      }
    }

    function makeTab(id, label) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gb4-tab' + (id === state.activeTab ? ' is-active' : '');
      btn.textContent = label;
      btn.addEventListener('click', () => {
        state.activeTab = id;
        Object.keys(tabBtns).forEach((k) => tabBtns[k].classList.toggle('is-active', k === id));
        Object.keys(panes).forEach((k) => panes[k].classList.toggle('is-active', k === id));
      });
      tabBar.appendChild(btn);
      tabBtns[id] = btn;
      const pane = document.createElement('div');
      pane.className = 'gb4-pane' + (id === state.activeTab ? ' is-active' : '');
      body.appendChild(pane);
      panes[id] = pane;
      return pane;
    }

    function makeGroup(parent, title, badge) {
      const g = document.createElement('div');
      g.className = 'gb4-group';
      const h = document.createElement('div');
      h.className = 'gb4-group-head';
      const t = document.createElement('h4');
      t.className = 'gb4-group-title';
      t.textContent = title;
      h.appendChild(t);
      if (badge) {
        const b = document.createElement('span');
        b.className = 'gb4-badge';
        b.textContent = badge;
        h.appendChild(b);
      }
      g.appendChild(h);
      parent.appendChild(g);
      return g;
    }

    function addPaneHead(pane, descText, focusKey, focusLbl) {
      const h = document.createElement('div');
      h.className = 'gb4-pane-head';
      const p = document.createElement('p');
      p.className = 'gb4-pane-desc';
      p.textContent = descText;
      h.appendChild(p);
      if (focusKey) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'gb4-mini-btn'; b.textContent = focusLbl;
        b.addEventListener('click', () => focusCamera(focusKey, false));
        h.appendChild(b);
      }
      pane.appendChild(h);
    }

    // Tab 1: Skeleton (8 Bone Scales + 8 PCA — both act additively on the same 61-dim skel_* space)
    const pSkel = makeTab('skeleton', 'Proportions');
    addPaneHead(pSkel, '61-dim analytical bone-scale space. Direct bone offsets and skeletal PCA act additively on the same 61 bones.', 'full', 'Focus Body');
    const gBones = makeGroup(pSkel, 'Bone-Scale Offsets (skel_*)', '8 groups / 61');
    const boneLabels = rawData.boneScaleLabels || [];
    const boneDetails = rawData.boneScaleDetails || [];
    for (let i = 0; i < boneLabels.length; i++) {
      const idx = 8 + i;
      addSlider(gBones, {
        tab: 'skeleton', key: `id_${idx}`, label: boneLabels[i], title: boneDetails[i] || boneLabels[i], min: -3, max: 3, step: 0.01,
        onChange: (v) => { state.identity[idx] = v; },
      });
    }
    const gPca = makeGroup(pSkel, 'Skeletal PCA', 'Top 8 / same 61');
    for (let i = 0; i < 8; i++) {
      addSlider(gPca, {
        tab: 'skeleton', key: `id_${i}`, label: i === 0 ? "Stature (PCA 1)" : `Skel PCA ${i + 1}`, min: -3, max: 3, step: 0.01,
        onChange: (v) => { state.identity[i] = v; },
      });
    }

    // Tab 2: Body Residual Deltas (body_000..007)
    const pBody = makeTab('body', 'Body');
    addPaneHead(pBody, '100-dim body build deltas (zero non-eye joint shift).', 'full', 'Focus Body');
    const gBody = makeGroup(pBody, 'Residual Body Deltas', '8 controls');
    for (let i = 0; i < 8; i++) {
      const idx = 16 + i;
      addSlider(gBody, {
        tab: 'body', key: `id_${idx}`, label: i === 0 ? 'Body volume (PCA 1)' : `body_${String(i).padStart(3, '0')}`, min: -3, max: 3, step: 0.01,
        onChange: (v) => { state.identity[idx] = v; },
      });
    }

    // Tab 3: Head Deltas (face_000..009)
    const pHead = makeTab('head', 'Face');
    addPaneHead(pHead, '183-dim head deltas (100 face, 80 teeth, 3 eyeball).', 'head', 'Focus Head');
    const gDesign = makeGroup(pHead, 'Face design', '8 controls');
    for(let i=0;i<FACE_DESIGN_LABELS.length;i++){
      const idx=42+i;
      addSlider(gDesign,{tab:'head',key:`id_${idx}`,label:FACE_DESIGN_LABELS[i],unit:'design',min:-1.5,max:1.5,step:0.01,onChange:(v)=>{state.identity[idx]=v}});
    }
    const gHead = makeGroup(pHead, 'Head / Face Identity Deltas', '10 controls');
    for (let i = 0; i < 10; i++) {
      const idx = 24 + i;
      addSlider(gHead, {
        tab: 'head', key: `id_${idx}`, label: `face_${String(i).padStart(3, '0')}`, min: -3, max: 3, step: 0.01,
        onChange: (v) => { state.identity[idx] = v; },
      });
    }

    // Tab 4: Hand Deltas (hand_000..007)
    const pHand = makeTab('hand', 'Hand');
    addPaneHead(pHand, '8 bilateral hand deltas (zero joint shift).', 'hand', 'Focus Hand');
    const gHand = makeGroup(pHand, 'Hand Identity Deltas', '8 / 8');
    for (let i = 0; i < 8; i++) {
      const idx = 34 + i;
      addSlider(gHand, {
        tab: 'hand', key: `id_${idx}`, label: `hand_${String(i).padStart(3, '0')}`, min: -3, max: 3, step: 0.01,
        onChange: (v) => { state.identity[idx] = v; },
      });
    }

    // Tab 5: Facial Expressions (16 interactive modes)
    const pExpr = makeTab('expr', 'Expression');
    addPaneHead(pExpr, '383-dim facial expressions (eyes, lower face, tongue, pupil).', 'head', 'Focus Head');
    const mirrorLbl = document.createElement('label');
    mirrorLbl.className = 'gb4-check-row';
    const mirrorCb = document.createElement('input');
    mirrorCb.type = 'checkbox'; mirrorCb.checked = true;
    mirrorCb.addEventListener('change', () => { state.mirrorEyes = mirrorCb.checked; });
    mirrorLbl.appendChild(mirrorCb);
    mirrorLbl.appendChild(document.createTextNode('Mirror Left & Right Eye Expressions'));
    pExpr.appendChild(mirrorLbl);

    const eyeSliders = {};
    const gEyes = makeGroup(pExpr, 'Eye Regions (L / R)', '8 controls');
    for (let i = 0; i < 4; i++) {
      const lIdx = i, rIdx = 4 + i;
      eyeSliders[lIdx] = addSlider(gEyes, {
        tab: 'expr', key: `ex_${lIdx}`, label: `L Eye Expr ${i + 1}`, min: -3, max: 3, step: 0.01,
        onChange: (v) => {
          state.expression[lIdx] = v;
          if (state.mirrorEyes && eyeSliders[rIdx]) {
            state.expression[rIdx] = v;
            eyeSliders[rIdx].input.value = String(v);
            eyeSliders[rIdx].valEl.textContent = eyeSliders[rIdx].fmt(v);
          }
        },
      });
    }
    for (let i = 0; i < 4; i++) {
      const lIdx = i, rIdx = 4 + i;
      eyeSliders[rIdx] = addSlider(gEyes, {
        tab: 'expr', key: `ex_${rIdx}`, label: `R Eye Expr ${i + 1}`, min: -3, max: 3, step: 0.01,
        onChange: (v) => {
          state.expression[rIdx] = v;
          if (state.mirrorEyes && eyeSliders[lIdx]) {
            state.expression[lIdx] = v;
            eyeSliders[lIdx].input.value = String(v);
            eyeSliders[lIdx].valEl.textContent = eyeSliders[lIdx].fmt(v);
          }
        },
      });
    }
    const gLow = makeGroup(pExpr, 'Lower Face, Tongue & Pupil', '8 controls');
    const lowNames = [
      [8, 'Lower Face 1'], [9, 'Lower Face 2'], [10, 'Lower Face 3'],
      [11, 'Lower Face 4'], [12, 'Lower Face 5'], [13, 'Tongue Mean'],
      [14, 'Tongue PC 1'], [15, 'Pupil Dilation'],
    ];
    for (const [idx, lbl] of lowNames) {
      addSlider(gLow, {
        tab: 'expr', key: `ex_${idx}`, label: lbl, min: -3, max: 3, step: 0.01,
        onChange: (v) => { state.expression[idx] = v; },
      });
    }

    // Tab 6: Articulated Pose
    const pPose = makeTab('pose', 'Pose');
    addPaneHead(pPose, '64 bone-aligned control joints + 24 twist helpers (88 LBS joints).', 'full', 'Focus Body');
    for (const grp of POSE_GROUPS) {
      const g = makeGroup(pPose, grp.title, grp.badge);
      for (const item of grp.items) {
        addSlider(g, {
          tab: 'pose', key: item.key, label: item.label,
          min: item.min, max: item.max, step: 1, unit: '°',
          onChange: (v) => { state.poseVals[item.key] = v; },
        });
      }
    }

    function resetAll() {
      state.identity.fill(0);
      state.expression.fill(0);
      state.poseVals = {};
      for (const r of sliderRefs) {
        r.input.value = '0';
        r.valEl.textContent = r.fmt(0);
      }
      dirtyMesh = true;
    }

    function applyPosePreset(pk) {
      const preset = POSE_PRESETS[pk] || {};
      state.poseVals = Object.assign({}, preset);
      const map = {};
      for (const grp of POSE_GROUPS) {
        for (const it of grp.items) map[it.key] = state.poseVals[it.key] || 0;
      }
      syncAllSliders(map);
      dirtyMesh = true;
    }

    function randomizeActive() {
      const tab = state.activeTab;
      if (tab === 'skeleton') {
        for (let i = 0; i < 8; i++) state.identity[i] = (Math.random() * 2 - 1) * (i === 0 ? 1.8 : 1.5);
        for (let i = 8; i < 16; i++) state.identity[i] = 0;
      } else if (tab === 'body') {
        for (let i = 16; i < 24; i++) state.identity[i] = (Math.random() * 2 - 1) * 1.1;
      } else if (tab === 'head') {
        for (let i = 24; i < 34; i++) state.identity[i] = (Math.random() * 2 - 1) * 1.15;
        for(let i=42;i<solver.numIdentity;i++)state.identity[i]=(Math.random()*2-1)*.65;
      } else if (tab === 'hand') {
        for (let i = 34; i < 42; i++) state.identity[i] = (Math.random() * 2 - 1) * 1.15;
      } else if (tab === 'expr') {
        for (let i = 0; i < 4; i++) {
          const v = (Math.random() * 2 - 1) * 1.7;
          state.expression[i] = v;
          state.expression[4 + i] = state.mirrorEyes ? v : (Math.random() * 2 - 1) * 1.7;
        }
        for (let i = 8; i < 13; i++) state.expression[i] = (Math.random() * 2 - 1) * 2.0;
        state.expression[13] = 0; state.expression[14] = 0; state.expression[15] = (Math.random() * 2 - 1) * 1.5;
      } else if (tab === 'pose') {
        const keys = Object.keys(POSE_PRESETS);
        applyPosePreset(keys[1 + Math.floor(Math.random() * (keys.length - 1))]);
        return;
      }
      const map = {};
      for (let i = 0; i < solver.numIdentity; i++) map[`id_${i}`] = state.identity[i];
      for (let i = 0; i < solver.numExpression; i++) map[`ex_${i}`] = state.expression[i];
      syncAllSliders(map);
      dirtyMesh = true;
    }


    function syncSettings(){
      const map = {};
      for(let i=0;i<solver.numIdentity;i++)map['id_'+i]=state.identity[i];
      for(let i=0;i<solver.numExpression;i++)map['ex_'+i]=state.expression[i];
      for(const grp of POSE_GROUPS)for(const item of grp.items)map[item.key]=state.poseVals[item.key]||0;
      syncAllSliders(map);dirtyMesh=true;
    }
    function settings(){return {schema:'mushroom-gnm-v4',identity:Array.from(state.identity),expression:Array.from(state.expression),pose:{...state.poseVals},mirrorEyes:state.mirrorEyes}}
    function loadSettings(x){
      if(!x||x.schema!=='mushroom-gnm-v4'||!Array.isArray(x.identity)||(x.identity.length!==solver.numIdentity&&x.identity.length!==42)||!Array.isArray(x.expression)||x.expression.length!==solver.numExpression||![...x.identity,...x.expression].every(Number.isFinite))throw Error('Invalid GNM project');
      state.identity.fill(0);state.identity.set(x.identity.map((v,i)=>Math.max(i>=42?-1.5:-3,Math.min(i>=42?1.5:3,v))));
      state.expression.set(x.expression.map(v=>Math.max(-3,Math.min(3,v))));
      state.poseVals={};
      for(const grp of POSE_GROUPS)for(const item of grp.items){const v=x.pose?.[item.key]||0;state.poseVals[item.key]=Number.isFinite(v)?Math.max(item.min,Math.min(item.max,v)):0}
      state.mirrorEyes=x.mirrorEyes!==false; mirrorCb.checked=state.mirrorEyes;
      syncSettings();
    }
    function applyIdentityPreset(k){
      resetAll();
      const d=root.GNM_PRESETS?.[k];if(d) state.identity.set(d);
      syncSettings();
    }
    function exportGLB(rigged){
      syncPoseRotations();
      const b=root.MushroomGLB.makeGLB(solver,state.identity,state.expression,state.rotationsBone,state.translation,rigged,settings());
      dirtyMesh=true;
      return b;
    }

    // Initial evaluation & render loop
    updateMeshNow();
    focusCamera('full',true);
    loadingEl.remove();

    controls.addEventListener('change', () => { needsRender = true; });
    controls.addEventListener('start', () => { camAnim = null; fitAuto=false; });

    let ro = null;
    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(() => {
        const w = canvasWrap.clientWidth || 640;
        const h = canvasWrap.clientHeight || 560;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        if(fitReady){const f=fitView(state.camPreset,fitAuto?null:camera.position.clone().sub(controls.target));camAnim=null;camera.position.copy(f.position);controls.target.copy(f.center);focusCenter=f.center.clone();controls.update()}
        needsRender = true;
      });
      ro.observe(canvasWrap);
    }

    let rafId = 0;
    function animate(now) {
      rafId = requestAnimationFrame(animate);
      if (dirtyMesh) updateMeshNow();
      if (camAnim) {
        const u = Math.min(1, (now - camAnim.t0) / camAnim.dur);
        const s = u * u * (3 - 2 * u);
        camera.position.lerpVectors(camAnim.p0, camAnim.p1, s);
        controls.target.lerpVectors(camAnim.t0Vec, camAnim.t1Vec, s);
        if (u >= 1) camAnim = null;
        needsRender = true;
      }
      if (controls.update() || needsRender) {
        renderer.render(scene, camera);
        needsRender = false;
      }
    }
    rafId = requestAnimationFrame(animate);

    return {
      solver: solver,
      settings, loadSettings, applyIdentityPreset, exportGLB,
      updateMeshNow,
      focusCamera: focusCamera,
      zoomCamera: function(factor) {
        camAnim = null;fitAuto=false;
        const d = camera.position.clone().sub(controls.target);
        const length = Math.max(controls.minDistance, Math.min(controls.maxDistance, d.length()*factor));
        camera.position.copy(controls.target.clone().add(d.setLength(length)));
        controls.update(); needsRender = true;
      },
      applyPosePreset: applyPosePreset,
      resetAll: resetAll,
      dispose: function () {
        cancelAnimationFrame(rafId);
        if (ro) ro.disconnect();
        renderer.dispose();
        container.innerHTML = '';
      },
    };
  }

  root.GNMBodyDemo = {
    mount: mount,
    GNMBodySolver: GNMBodySolver,
  };
})(window);
