/*
 * The tarp.
 *
 * A small cloth simulation drawn with plain WebGL2 (no 3D library). Two shapes:
 *
 *   canopy  a wide sheet on a rope, seen from below. Rain lands on top, pools
 *           and runs off the far edge. Used on the home page.
 *   sheet   a sheet held by four corner ropes. Corners can be tied and untied.
 *           Used by sign-up (each step ties a corner) and Fraud Guard.
 *
 * createTarpScene() returns null when WebGL2 is missing, so callers can show a
 * still picture instead.
 */

const VERT_CLOTH = `#version 300 es
in vec3 aPos; in vec3 aNor; in vec2 aUv; in float aWater;
uniform mat4 uVP; out vec3 vP; out vec3 vN; out vec2 vUv; out float vW;
void main(){ vP=aPos; vN=aNor; vUv=aUv; vW=aWater; gl_Position=uVP*vec4(aPos,1.); }`;

const FRAG_CLOTH = `#version 300 es
precision highp float;
in vec3 vP; in vec3 vN; in vec2 vUv; in float vW; out vec4 o;
uniform vec3 uEye; uniform float uT,uRain,uRoof,uLit,uE; uniform vec2 uSize; uniform sampler2D uPrint; uniform vec4 uPins[24];
float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
vec2 drum(vec2 m){ vec2 r=vec2(0.); for(int k=0;k<2;k++){ vec2 g=m*(k==0?11.:17.), id=floor(g), q=fract(g)-.5; float s=h1(id+float(k)*31.), ph=uT*(.9+s*1.1)+s*17., t=fract(ph);
  float d=length(q-(vec2(h1(id+3.1),h1(id+7.7))-.5)*.5), on=step(1.-uRain*.8,h1(id+floor(ph)*.37)); r+=on*vec2(smoothstep(.07,0.,abs(d-t*.36))*(1.-t)*(1.-t),smoothstep(.12,.02,d)*smoothstep(.20,0.,t)); } return r; }
float ridge(float x,float w){ float d=abs(fract(x-.5)-.5); return exp(-d*d/(w*w)); }
void main(){
  vec3 N=normalize(vN), V=normalize(uEye-vP); bool under=!gl_FrontFacing;
  vec2 m=vUv*uSize;
  // packing creases: a tarp keeps the grid it was folded in
  vec2 wob=vec2(vn(m*2.3)-.5,vn(m*2.1+9.)-.5)*.05; vec2 c=(m+wob)/vec2(.52,.46);
  float cx=ridge(c.x,.028), cy=ridge(c.y,.028), sx=fract(c.x-.5)-.5, sy=fract(c.y-.5)-.5;
  vec3 T=normalize(cross(vec3(0,0,1),N)+vec3(1e-4,0,0)), B=cross(N,T);
  float chk=mod(floor(c.x)+floor(c.y),2.)*2.-1.;
  vec3 n=N+T*(sx*cx*3.9+chk*.05)+B*(sy*cy*3.9-chk*.04);
  float k0=vn(m*5.)+.5*vn(m*11.), kx=vn((m+vec2(.02,0))*5.)+.5*vn((m+vec2(.02,0))*11.), ky=vn((m+vec2(0,.02))*5.)+.5*vn((m+vec2(0,.02))*11.);
  n+=(T*(k0-kx)+B*(k0-ky))*.6;
  // folds fanning out of the nearest eyelets
  int a0=int(clamp(floor(vUv.x*(uE-1.)),0.,uE-2.)), E=int(uE);
  for(int q=0;q<4;q++){ vec4 pin=uPins[a0+(q&1)+(q>1?E:0)]; vec2 d=m-pin.xy; float r=length(d), a=atan(d.y,d.x);
    n+=(T*cos(a+1.57)+B*sin(a+1.57))*sin(a*13.+float(q)*1.7)*exp(-r*pin.z)*pin.w*.55; }
  n=normalize(n); if(under) n=-n;
  vec2 wv=m*150.; float fw=max(fwidth(wv.x),fwidth(wv.y)), wa=smoothstep(1.4,.25,fw), weave=sin(wv.x*3.1416)*sin(wv.y*3.1416)*.5*wa;
  vec3 L=normalize(vec3(-.25,.95,.35)); float white=max(cx,cy)*.5; vec3 col;
  if(under){
    float pool=smoothstep(0.,1.,vW), through=max(dot(-n,L),0.), thick=1.-.62*pool;
    float cloud=vn(m*.9+vec2(uT*.03,0.))*.6+vn(m*2.4)*.4;
    float edge=exp(-(1.-vUv.y/uRoof)*3.2)*.30+exp(-(vUv.y/uRoof)*5.)*.16;
    float lum=through*thick*(.50+.42*cloud)+edge*thick+.02;
    col=mix(vec3(.006,.060,.300),vec3(.060,.420,1.),clamp(lum,0.,1.)); col+=vec3(.05,.16,.12)*smoothstep(.55,1.05,lum);
    col*=.93+weave*.24; col+=vec3(.16,.30,.36)*white*through*.62;
    col+=vec3(.10,.24,.30)*smoothstep(.12,.34,vW)*smoothstep(.75,.38,vW)*.55;
    // rain drumming on the other side
    vec2 hit=drum(m); col+=hit.x*vec3(.06,.13,.16)-hit.y*vec3(.02,.15,.37);
  } else {
    float dif=max(dot(n,L),0.); col=vec3(.022,.225,.760)*(.34+.86*dif)+vec3(.02,.05,.09)*(n.y*.5+.5); col*=.96+weave*.2;
    col=mix(col,vec3(.36,.60,.95),white*.42);
    float nh=max(dot(n,normalize(L+V)),0.); col+=vec3(.85,.93,1.)*(pow(nh,38.)*.55+pow(nh,7.)*.12);
    if(uRoof>.999){ float pool=smoothstep(.10,.55,vW); vec2 hit=drum(m*.8); col=mix(col,col*.62+vec3(.10,.17,.23)*(.6+.4*max(N.y,0.)),pool*.85);
      col+=hit.x*vec3(.30,.36,.40)*(.35+pool)-hit.y*vec3(.05,.08,.14); float a=texture(uPrint,vUv).a; a*=.93-.3*vn(m*60.)*wa; col=mix(col,vec3(.90,.95,.98)*(.55+.5*max(dot(n,L),0.)),a*(1.-pool*.35)); }
  }
  // welded hem
  vec2 ed=min(vUv,1.-vUv)*uSize; float hd=min(ed.x,ed.y);
  col=mix(col,col*(under?.62:.80),smoothstep(.052,.046,hd)); col+=vec3(.035,.063,.084)*smoothstep(.010,0.,abs(hd-.049));
  if(!under&&uRoof<.999){ float a=texture(uPrint,vec2(vUv.x,(vUv.y-uRoof)/(1.-uRoof))).a*step(uRoof+.004,vUv.y); a*=.92-.35*vn(m*60.)*wa; col=mix(col,vec3(.90,.95,.98)*(.62+.45*max(dot(n,L),0.)),a); }
  col=pow(clamp(col*uLit,0.,1.),vec3(1./2.2)); col+=(h1(gl_FragCoord.xy+fract(uT))-.5)*.012; o=vec4(col,1.);
}`;

const VERT_RAIN = `#version 300 es
in vec2 aQ; in vec4 aR; uniform mat4 uVP; uniform float uT,uRain,uFull; uniform vec3 uCan; uniform vec4 uFoot; uniform vec2 uRes,uWind; out float vA; out float vS;
void main(){ float H=6.4, sp=8.5+aR.w*3.5, y=2.9-mod(aR.y*H+uT*sp,H), len=.26+.30*aR.w;
  vec3 p=vec3(aR.x,y,aR.z), dir=normalize(vec3(uWind.x,-1.,uWind.y)); p.xz+=dir.xz*(2.9-y);
  bool inside=p.x>uFoot.x&&p.x<uFoot.y&&p.z>uFoot.z&&p.z<uFoot.w; float ht=mix(uCan.y,uCan.x,(p.z-uFoot.z)/(uFoot.w-uFoot.z));
  vA=1.; if(inside&&y<ht) vA=0.; if(p.z>=uFoot.w) vA=0.; if(!inside) vA*=mix(smoothstep(uCan.z+.4,uCan.z+1.5,y),1.,uFull);
  vA*=step(aR.w*.999,uRain)*(.35+.65*smoothstep(-5.,1.,p.z));
  vec4 a=uVP*vec4(p,1.), b=uVP*vec4(p+dir*len,1.); vec2 sa=a.xy/a.w*uRes, sb=b.xy/b.w*uRes, d=normalize(sb-sa+1e-5), nn=vec2(-d.y,d.x);
  vec4 c=mix(a,b,aQ.y); float w=(.42+.55*smoothstep(-3.,1.,p.z))*uRes.y/900.; c.xy+=nn*aQ.x*w/uRes*c.w*2.; gl_Position=vA>0.?c:vec4(2.,2.,2.,1.); vS=aQ.y; }`;
const FRAG_RAIN = `#version 300 es
precision mediump float; in float vA,vS; uniform vec4 uCol; out vec4 o; void main(){ float a=vA*uCol.a*(1.-vS*.75); o=vec4(uCol.rgb*a,a); }`;

const VERT_DROP = `#version 300 es
in vec4 aP; uniform mat4 uVP; uniform float uPx; void main(){ gl_Position=uVP*vec4(aP.xyz,1.); gl_PointSize=max(1.5,uPx*aP.w/gl_Position.w); }`;
const FRAG_DROP = `#version 300 es
precision mediump float; uniform vec4 uCol; out vec4 o; void main(){ vec2 q=gl_PointCoord-.5; float a=smoothstep(.5,.30,length(q)); vec3 c=mix(uCol.rgb,vec3(1.),smoothstep(.24,0.,length(q-vec2(-.12,-.14)))); a*=uCol.a; o=vec4(c*a,a); }`;
const FRAG_EYELET = `#version 300 es
precision mediump float; out vec4 o; void main(){ vec2 q=(gl_PointCoord-.5)*2.; q.x*=1.12; float r=length(q), a=smoothstep(.98,.90,r)*smoothstep(.40,.47,r), ang=atan(q.y,q.x), tor=1.-abs((r-.70)/.29);
  float l=.42+.58*pow(max(0.,tor),.6)*(.55+.45*sin(ang-1.9+(r-.7)*4.)); l+=.35*pow(max(0.,sin(ang+2.4)),14.); o=vec4(mix(vec3(.30,.35,.38),vec3(1.),l)*a,a); }`;

const VERT_ROPE = `#version 300 es
in vec3 aPos,aDir; in vec2 aS; uniform mat4 uVP; uniform vec2 uRes; uniform float uW; out vec2 vS;
void main(){ vec4 a=uVP*vec4(aPos,1.), b=uVP*vec4(aPos+aDir*.02,1.); vec2 d=normalize((b.xy/b.w-a.xy/a.w)*uRes+1e-6), n=vec2(-d.y,d.x); a.xy+=n*aS.x*(uW*uRes.y/a.w)/uRes*a.w; gl_Position=a; vS=aS; }`;
const FRAG_ROPE = `#version 300 es
precision mediump float; in vec2 vS; uniform vec3 uCol; out vec4 o; void main(){ float x=vS.x, sh=sqrt(max(0.,1.-x*x)), tw=.5+.5*sin(vS.y*230.+x*2.6); vec3 c=uCol*(.38+.62*sh)*(.62+.5*tw)+vec3(.14)*pow(sh,8.)*tw; o=vec4(pow(c,vec3(1./2.2)),1.); }`;

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const mix = (a, b, t) => a + (b - a) * t;
const mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const outQuart = (t) => 1 - (1 - clamp01(t)) ** 4;
const glide = (t) => {
  const v = clamp01(t);
  return 1 - (1 - v) ** 3 * (1 + 1.2 * v);
};

function perspective(fov, aspect, near, far) {
  const t = 1 / Math.tan(fov / 2);
  return [t / aspect, 0, 0, 0, 0, t, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0];
}
function lookAt(eye, at) {
  const z = unit(sub(eye, at));
  const x = unit(cross([0, 1, 0], z));
  const y = cross(z, x);
  return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1];
}
function multiply(a, b) {
  const o = new Array(16).fill(0);
  for (let i = 0; i < 4; i += 1) for (let j = 0; j < 4; j += 1) for (let k = 0; k < 4; k += 1) o[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k];
  return o;
}

export const presets = {
  canopy: {
    width: 5.2, depth: 2.5, front: 0, back: -0.1, valance: 0.42, slack: 1.035, edge: 1.003, eyelets: 7,
    nx: 64, nz: 20, nv: 6, rain: 0.8, wind: 0.05, drops: 2600, rope: 0.02, load: 7, sag: 0.2, hold: 0.07, deep: 1.2,
    cameraStart: { fov: 36, eye: [0, -1.95, 4.9], at: [0, -0.62, 0] },
    cameraEnd: { fov: 52, eye: [0, -1.25, 1.7], at: [0, 0.35, -0.8] },
  },
  sheet: {
    width: 3.1, depth: 2.2, front: 0, back: 0.06, valance: 0, slack: 0.992, edge: 0.992, eyelets: 2,
    nx: 34, nz: 24, nv: 0, rain: 0.75, wind: 0.05, drops: 900, rope: 0.042, load: 1.6, sag: 0.1, hold: Infinity, deep: Infinity, rounds: 16, rainOver: true,
    cameraStart: { fov: 32, eye: [0, 3.1, 5.6], at: [0, -0.12, 0] },
  },
};

export function createTarpScene(canvas, options = {}) {
  const gl = canvas.getContext("webgl2", {
    alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "low-power", preserveDrawingBuffer: Boolean(options.preserve),
  });
  if (!gl) return null;

  const program = (vert, frag) => {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]].forEach(([type, source]) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, source);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "Shader failed");
      gl.attachShader(p, s);
    });
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "Program failed");
    const uniforms = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i += 1) {
      const { name } = gl.getActiveUniform(p, i);
      uniforms[name.replace("[0]", "")] = gl.getUniformLocation(p, name);
    }
    const attributes = {};
    return { p, u: uniforms, a: (n) => (attributes[n] ??= gl.getAttribLocation(p, n)) };
  };

  let cloth, rain, dropProgram, eyeletProgram, ropeProgram;
  try {
    cloth = program(VERT_CLOTH, FRAG_CLOTH);
    rain = program(VERT_RAIN, FRAG_RAIN);
    dropProgram = program(VERT_DROP, FRAG_DROP);
    eyeletProgram = program(VERT_DROP, FRAG_EYELET);
    ropeProgram = program(VERT_ROPE, FRAG_ROPE);
  } catch {
    return null;
  }

  const S = { ...presets[options.preset || "canopy"], ...options };
  const sheetMode = S.valance === 0;
  const buffers = {};
  ["pos", "nor", "uv", "water", "index", "quad", "seed", "points", "rope"].forEach((k) => (buffers[k] = gl.createBuffer()));

  let NX, NY, NZ, N, P, Q, W, normals, constraints, index, pins, pinData, roof, sheetSize;
  const zFront = () => S.depth * 0.42;
  const zBack = () => -S.depth * 0.58;

  const onePixel = new Uint8Array(4);
  let time = 0;
  let raise = options.raise ?? 1;
  let gustForce = 0;
  let gustX = 0;
  let view = 0;
  let VP = null;
  let eye = [0, 0, 1];
  let random = 7;
  const rnd = () => {
    random = (random * 16807) % 2147483647;
    return random / 2147483647;
  };
  const drops = [];
  const MAX_DROPS = S.maxDrops || 600;

  function build() {
    NX = S.nx; NZ = S.nz; NY = NZ + S.nv; N = NX * NY;
    P = new Float32Array(N * 3); Q = new Float32Array(N * 3); W = new Float32Array(N); normals = new Float32Array(N * 3);
    const uv = new Float32Array(N * 2);
    const lx = S.width * S.slack;
    const lz = S.depth * S.slack;
    sheetSize = [lx, lz + S.valance];
    roof = lz / (lz + S.valance);
    for (let j = 0; j < NY; j += 1) {
      for (let i = 0; i < NX; i += 1) {
        const a = i / (NX - 1);
        const k = j * NX + i;
        let y, z, v;
        if (j < NZ) {
          const b = j / (NZ - 1);
          z = mix(zBack(), zFront(), b); y = mix(S.back, S.front, b); v = b * roof;
        } else {
          const b = (j - NZ + 1) / S.nv;
          z = zFront() + 0.01 * b; y = S.front - b * S.valance; v = roof + b * (1 - roof);
        }
        P.set([(a - 0.5) * S.width, y, z], k * 3);
        uv.set([a, v], k * 2);
      }
    }
    Q.set(P);

    const id = (i, j) => j * NX + i;
    const dz = lz / (NZ - 1);
    const dv = S.nv ? S.valance / S.nv : 0;
    const seg = (j) => (j < NZ - 1 ? dz : dv);
    const c = [];
    for (let j = 0; j < NY; j += 1) {
      for (let i = 0; i < NX; i += 1) {
        let dx = lx / (NX - 1);
        if (!sheetMode) {
          const q = j < NZ ? Math.min(1, (NZ - 1 - j) / 7) : Math.min(1, (j - NZ + 1) / 3);
          dx = (S.width * (S.edge + (S.slack - S.edge) * q * q * (0.4 + 0.6 * Math.min(1, j / 4)))) / (NX - 1);
        }
        if (i < NX - 1) c.push(id(i, j), id(i + 1, j), dx, 1);
        if (j < NY - 1) c.push(id(i, j), id(i, j + 1), seg(j), 1);
        if (i < NX - 1 && j < NY - 1) {
          const d = Math.hypot(lx / (NX - 1), seg(j));
          c.push(id(i, j), id(i + 1, j + 1), d, 0.35, id(i + 1, j), id(i, j + 1), d, 0.35);
        }
        if (i < NX - 2) c.push(id(i, j), id(i + 2, j), dx * 2, 0.1);
        if (j < NY - 2 && j !== NZ - 2) c.push(id(i, j), id(i, j + 2), seg(j) + seg(j + 1), 0.1);
      }
    }
    constraints = Float32Array.from(c);

    pins = [];
    pinData = new Float32Array(24 * 4);
    const E = S.eyelets;
    ["back", "front"].forEach((side, s) => {
      for (let e = 0; e < E; e += 1) {
        const i = Math.round((e / (E - 1)) * (NX - 1));
        const j = s ? NZ - 1 : 0;
        const inward = 1 - Math.abs((e / (E - 1)) * 2 - 1);
        const target = [(i / (NX - 1) - 0.5) * S.width, (s ? S.front : S.back) - (s ? 0.035 : 0.02) * inward, s ? zFront() : zBack()];
        const sign = e === 0 ? -1 : 1;
        pins.push({
          k: id(i, j), e, front: Boolean(s), target, held: true, t: 1, from: target,
          anchor: sheetMode ? [target[0] + sign * 7, target[1] + (s ? 2.3 : 2.9), target[2] + (s ? 0.9 : -0.9)] : null,
        });
        const end = e === 0 || e === E - 1;
        pinData.set([(i / (NX - 1)) * sheetSize[0], (s ? roof : 0) * sheetSize[1], sheetMode ? 1.5 : s ? (end ? 2.1 : 3.4) : 3.2, s ? 1 : 0.7], (s * E + e) * 4);
      }
    });

    const tri = [];
    for (let j = 0; j < NY - 1; j += 1) for (let i = 0; i < NX - 1; i += 1) tri.push(id(i, j), id(i, j + 1), id(i + 1, j), id(i + 1, j), id(i, j + 1), id(i + 1, j + 1));
    index = new Uint16Array(tri);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers.index);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers.uv);
    gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW);
  }

  const rainCount = S.drops;
  {
    const seeds = new Float32Array(rainCount * 4);
    for (let i = 0; i < rainCount; i += 1) seeds.set([(rnd() - 0.5) * 11, rnd(), -5.2 + rnd() * 6.2, rnd()], i * 4);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers.quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, 0, 1, 0, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers.seed);
    gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);
  }

  const texture = gl.createTexture();
  function setPrint(source) {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const anisotropy = gl.getExtension("EXT_texture_filter_anisotropic");
    if (anisotropy) gl.texParameterf(gl.TEXTURE_2D, anisotropy.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  }
  {
    const blank = document.createElement("canvas");
    blank.width = 2;
    blank.height = 2;
    setPrint(blank);
  }

  function addDrop(x, y, z, vx, vy, vz, life, size) {
    if (drops.length < MAX_DROPS) drops.push({ x, y, z, vx, vy, vz, life, size });
  }

  function hold() {
    for (let q = 0; q < pins.length; q += 1) {
      const p = pins[q];
      if (!p.held) continue;
      const k = p.k * 3;
      let x, y, z;
      if (raise < 1 && !sheetMode) {
        // pulled across from the left, eyelet by eyelet, along the rope
        const r = glide(raise * 1.35 - (1 - p.e / (S.eyelets - 1)) * 0.35);
        x = mix(-S.width * 0.5 - 0.35 + 0.05 * p.e, p.target[0], r);
        y = p.target[1] + (p.front ? 0 : (1 - r) * 0.06);
        z = mix(p.target[2] * 0.55, p.target[2], r);
      } else {
        const r = outQuart(p.t);
        x = mix(p.from[0], p.target[0], r); y = mix(p.from[1], p.target[1], r); z = mix(p.from[2], p.target[2], r);
      }
      P[k] = x; P[k + 1] = y; P[k + 2] = z; Q[k] = x; Q[k + 1] = y; Q[k + 2] = z;
    }
  }

  function step(dt) {
    time += dt;
    const dt2 = dt * dt;
    const g = 9.8 * dt2 * 0.55;
    const drag = raise < 1 ? 0.95 : 0.987;
    const wind = Math.sin(time * 0.9) * 0.5 + Math.sin(time * 2.3 + 1) * 0.3 + Math.sin(time * 5.1) * 0.12;
    for (let q = 0; q < pins.length; q += 1) if (pins[q].t < 1) pins[q].t = Math.min(1, pins[q].t + dt * 1.5);

    for (let j = 0; j < NY; j += 1) {
      const flap = j >= NZ ? (j - NZ + 1) / S.nv : 0;
      const nearFront = sheetMode ? 1 : Math.min(1, (NZ - 1 - j) / 5);
      for (let i = 0; i < NX; i += 1) {
        const k = j * NX + i;
        const k3 = k * 3;
        const x = P[k3], y = P[k3 + 1], z = P[k3 + 2];
        const local = Math.sin(x * 2.1 + time * 2.7) + 0.6 * Math.sin(x * 4.7 - time * 3.9);
        const load = j < NZ ? 1 + W[k] * S.load * nearFront : 1.25;
        const dx = x - gustX;
        P[k3] = x + (x - Q[k3]) * drag + S.wind * wind * flap * 3 * dt2;
        P[k3 + 1] = y + (y - Q[k3 + 1]) * drag - g * load + (j < NZ ? S.wind * local * dt2 * 5 : 0);
        P[k3 + 2] = z + (z - Q[k3 + 2]) * drag + (S.wind * (wind + 0.55 * local) * (flap * 9 + 1) + gustForce * Math.exp(-dx * dx * 1.6) * (flap * 16 + 2)) * dt2 * 4;
        Q[k3] = x; Q[k3 + 1] = y; Q[k3 + 2] = z;
      }
    }
    gustForce *= 0.94;

    const zf = zFront();
    const dz = S.depth / (NZ - 1);
    const rounds = raise < 1 ? 13 : S.rounds || 7;
    for (let n = 0; n < rounds; n += 1) {
      hold();
      for (let c = 0; c < constraints.length; c += 4) {
        const a = constraints[c] * 3, b = constraints[c + 1] * 3;
        const dx = P[b] - P[a], dy = P[b + 1] - P[a + 1], dzz = P[b + 2] - P[a + 2];
        const l = Math.sqrt(dx * dx + dy * dy + dzz * dzz) + 1e-9;
        const f = ((l - constraints[c + 2]) / l) * 0.5 * constraints[c + 3];
        P[a] += dx * f; P[a + 1] += dy * f; P[a + 2] += dzz * f;
        P[b] -= dx * f; P[b + 1] -= dy * f; P[b + 2] -= dzz * f;
      }
      if (!sheetMode) {
        // the front flap always hangs in front of the roof
        for (let i = 0; i < NX; i += 1) {
          const edgeY = P[((NZ - 1) * NX + i) * 3 + 1];
          for (let j = NZ - 5; j < NZ - 1; j += 1) {
            const k3 = (j * NX + i) * 3;
            const limit = zf - (NZ - 1 - j) * dz * 0.72;
            if (P[k3 + 2] > limit) P[k3 + 2] = limit;
            const top = edgeY - (NZ - 1 - j) * 0.006;
            if (raise >= 1 && P[k3 + 1] > top) P[k3 + 1] += (top - P[k3 + 1]) * 0.6;
          }
          for (let j = NZ; j < NY; j += 1) {
            const k3 = (j * NX + i) * 3;
            if (P[k3 + 2] < zf + 0.015) P[k3 + 2] = zf + 0.015;
            // and hangs down: a flap flipped up by the pull drops straight back
            const lowest = edgeY - (j - NZ + 1) * (S.valance / S.nv);
            const lifted = P[k3 + 1] - lowest;
            if (lifted > 0.03) P[k3 + 1] -= (lifted - 0.03) * 0.3;
          }
        }
      }
    }
    if (S.ground !== undefined) {
      for (let k3 = 0; k3 < N * 3; k3 += 3) {
        if (P[k3 + 1] < S.ground) {
          P[k3 + 1] = S.ground;
          // wet cloth drags on the road
          P[k3] -= (P[k3] - Q[k3]) * 0.7;
          P[k3 + 2] -= (P[k3 + 2] - Q[k3 + 2]) * 0.7;
        }
      }
    }
    hold();
    water(dt);

    for (let i = 0; i < drops.length; i += 1) {
      const d = drops[i];
      d.vy -= 9.8 * dt;
      d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
      d.life -= dt;
      if (d.life <= 0 || d.y < S.ground) {
        drops[i] = drops[drops.length - 1];
        drops.pop();
        i -= 1;
      }
    }
  }

  // Rain lands, runs downhill across the sheet and spills off the edges.
  function water(dt) {
    const add = S.rain * dt * 0.03 * raise;
    for (let k = 0; k < NZ * NX; k += 1) W[k] += add;
    for (let s = 0; s < 2; s += 1) {
      for (let j = 0; j < NZ; j += 1) {
        for (let i = 0; i < NX; i += 1) {
          const k = j * NX + i;
          for (let q = 0; q < 4; q += 1) {
            const n = q === 0 ? (i < NX - 1 ? k + 1 : -1) : q === 1 ? (i > 0 ? k - 1 : -1) : q === 2 ? (j < NZ - 1 ? k + NX : -1) : j > 0 ? k - NX : -1;
            if (n < 0) continue;
            const d = P[k * 3 + 1] + W[k] * 0.05 - P[n * 3 + 1] - W[n] * 0.05;
            if (d > 0) {
              const f = Math.min(W[k] * 0.24, d * 1.5 * Math.max(W[k], 0.02));
              W[k] -= f; W[n] += f;
            }
          }
        }
      }
    }
    const spill = (k, share, at) => {
      const o = W[k] * share;
      W[k] -= o;
      if (o > 0.003 + rnd() * 0.09) {
        const k3 = at * 3;
        const big = Math.min(1, o * 3);
        for (let q = 0; q < (o > 0.05 ? 3 : 1); q += 1) addDrop(P[k3] + (rnd() - 0.5) * 0.06, P[k3 + 1] - rnd() * 0.05, P[k3 + 2] + 0.01, (rnd() - 0.5) * 0.15, -0.2 - big * 0.8, 0.05 + big * 0.35, 0.9, 0.011 + rnd() * 0.009 + big * 0.006);
      }
    };
    for (let i = 0; i < NX; i += 1) {
      spill(i, sheetMode ? 0.2 : 0.06, i);
      const f = (NZ - 1) * NX + i;
      spill(f, sheetMode ? 0.25 : 0.35, (NY - 1) * NX + i);
    }
    if (sheetMode) for (let j = 1; j < NZ - 1; j += 1) { spill(j * NX, 0.25, j * NX); spill(j * NX + NX - 1, 0.25, j * NX + NX - 1); }
    // A full tarp runs over. Without a limit the pool drags the sheet lower for
    // as long as the page stays open, until it hangs over the words below.
    let held = 0;
    for (let k = 0; k < NZ * NX; k += 1) {
      W[k] = Math.min(W[k] * 0.999, S.deep);
      held += W[k];
    }
    const room = (S.hold * NZ * NX) / held;
    if (room < 1) for (let k = 0; k < NZ * NX; k += 1) W[k] *= room;

    // spray kicked up along the leading edge
    const n = S.rain * raise * 26 * dt;
    for (let q = 0; q < n; q += 1) {
      if (rnd() > 0.55) continue;
      const row = sheetMode ? (rnd() * (NZ - 1)) | 0 : NZ - 1 - ((rnd() * 5) | 0);
      const k3 = (row * NX + ((rnd() * (NX - 1)) | 0)) * 3;
      addDrop(P[k3] + (rnd() - 0.5) * 0.08, P[k3 + 1] + 0.015, P[k3 + 2], (rnd() - 0.5) * 0.7, 0.5 + rnd() * 1.15, 0.1 + rnd() * 0.3, 0.16 + rnd() * 0.2, 0.006 + rnd() * 0.007);
    }
  }

  function computeNormals() {
    normals.fill(0);
    for (let t = 0; t < index.length; t += 3) {
      const a = index[t] * 3, b = index[t + 1] * 3, c = index[t + 2] * 3;
      const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2];
      const vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      normals[a] += x; normals[a + 1] += y; normals[a + 2] += z;
      normals[b] += x; normals[b + 1] += y; normals[b + 2] += z;
      normals[c] += x; normals[c + 1] += y; normals[c + 2] += z;
    }
  }

  const point = (k) => [P[k * 3], P[k * 3 + 1], P[k * 3 + 2]];

  function ribbon(points, out) {
    let run = 0;
    points.forEach((p, i) => {
      const d = unit(sub(points[Math.min(i + 1, points.length - 1)], points[Math.max(i - 1, 0)]));
      if (i) run += Math.hypot(...sub(p, points[i - 1]));
      if (i === 0) out.push(...p, ...d, -1, run);
      out.push(...p, ...d, -1, run, ...p, ...d, 1, run);
      if (i === points.length - 1) out.push(...p, ...d, 1, run);
    });
  }
  const line = (a, b, sag, steps = 14) => Array.from({ length: steps + 1 }, (_, q) => {
    const t = q / steps;
    const p = mix3(a, b, t);
    p[1] -= Math.sin(t * Math.PI) * sag;
    return p;
  });

  function ropeGeometry() {
    const out = [];
    if (sheetMode) {
      pins.forEach((p) => {
        const c = point(p.k);
        if (p.held) {
          const reach = outQuart(p.t);
          ribbon(line(c, p.anchor, 0.16 + (1 - reach) * 0.6, 26), out);
        } else {
          // the rope swings loose where the corner used to be
          const sway = Math.sin(time * 1.7 + p.e) * 0.06;
          const end = mix3(p.target, p.anchor, 0.1);
          ribbon([...line(p.anchor, end, 0.16, 22), ...line(end, [end[0] + sway, end[1] - 0.8, end[2]], 0, 8).slice(1)], out);
          ribbon(line(c, [c[0] + sway, c[1] - 0.2, c[2]], 0, 5), out);
        }
      });
      return out;
    }
    const front = pins.filter((p) => p.front);
    const reach = S.width / 2 + 3.2;
    const z = zFront() + 0.014;
    const path = line([-reach, S.front + 0.5, z], [point(front[0].k)[0], point(front[0].k)[1] + 0.004, z], 0.02, 10).slice(0, -1);
    front.forEach((p, i) => {
      const a = point(p.k);
      a[1] += 0.004; a[2] += 0.014;
      path.push(a);
      if (i < front.length - 1) {
        const b = point(front[i + 1].k);
        b[1] += 0.004; b[2] += 0.014;
        path.push(...line(a, b, 0.012, 6).slice(1, -1));
      }
    });
    path.push(...line(path[path.length - 1], [reach, S.front + 0.5, z], 0.02 + (1 - Math.min(1, raise)) * 0.12, 10).slice(1));
    ribbon(path, out);
    pins.filter((p) => !p.front && (p.e === 0 || p.e === S.eyelets - 1)).forEach((p) => {
      const c = point(p.k);
      const s = p.e === 0 ? -1 : 1;
      ribbon(line(c, [c[0] + s * 2.4, c[1] + 0.9, c[2] - 0.6], 0.05), out);
    });
    return out;
  }

  // Where a world point lands vertically (-1..1) with the resting camera.
  function restingY(p) {
    const a = S.cameraStart;
    const m = multiply(perspective((a.fov * Math.PI) / 180, 1, 0.1, 40), lookAt(a.eye, a.at));
    return (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / (m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]);
  }

  // The page decides where the rope and the low edge sit; the lens follows.
  function lens() {
    if (!S.frame) return [1, 0];
    const top = restingY([0, S.front, zFront()]);
    const low = restingY([0, S.back - S.sag, zBack()]);
    const wantTop = 1 - 2 * S.frame.rope;
    const scale = (wantTop - (1 - 2 * S.frame.low)) / (top - low);
    return [scale, wantTop - scale * top];
  }

  function camera() {
    const a = S.cameraStart, b = S.cameraEnd || a;
    const t = view * view * (3 - 2 * view);
    eye = mix3(a.eye, b.eye, t);
    const [scale, shift] = lens();
    const k = mix(scale, 1, t);
    const s = mix(shift, 0, t);
    const projection = multiply([k, 0, 0, 0, 0, k, 0, 0, 0, 0, 1, 0, 0, s, 0, 1], perspective((mix(a.fov, b.fov, t) * Math.PI) / 180, canvas.width / canvas.height, 0.1, 40));
    VP = multiply(projection, lookAt(eye, mix3(a.at, b.at, t)));
  }

  /** Where a world point lands on the canvas, as 0..1 from the top left. */
  function project(p) {
    if (!VP) camera();
    const w = VP[3] * p[0] + VP[7] * p[1] + VP[11] * p[2] + VP[15];
    return [
      ((VP[0] * p[0] + VP[4] * p[1] + VP[8] * p[2] + VP[12]) / w) * 0.5 + 0.5,
      0.5 - ((VP[1] * p[0] + VP[5] * p[1] + VP[9] * p[2] + VP[13]) / w) * 0.5,
    ];
  }

  /** Width of the world visible at the rope, so the tarp can span the page. */
  function visibleWidth(aspect) {
    const a = S.cameraStart;
    const distance = Math.hypot(a.eye[1] - S.front, a.eye[2] - zFront());
    return (2 * Math.tan((a.fov * Math.PI) / 360) * aspect * distance) / lens()[0];
  }

  const attribute = (location, buffer, size, stride = 0, offset = 0, divisor = 0) => {
    if (location < 0) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, stride, offset);
    gl.vertexAttribDivisor(location, divisor);
  };
  const upload = (buffer, data) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
  };

  function drawRain(w, h) {
    gl.useProgram(rain.p);
    gl.uniformMatrix4fv(rain.u.uVP, false, VP);
    gl.uniform1f(rain.u.uT, time);
    gl.uniform1f(rain.u.uRain, S.rain);
    gl.uniform1f(rain.u.uFull, S.rainEverywhere ? 1 : 0);
    gl.uniform3f(rain.u.uCan, S.front + 0.02, S.back + 0.02, S.back - 1.4);
    const covered = sheetMode && pins.some((p) => !p.held) ? 0.5 : 1;
    gl.uniform4f(rain.u.uFoot, -S.width / 2, -S.width / 2 + S.width * Math.min(1, raise * 1.2) * covered, zBack(), zFront() + 0.02);
    gl.uniform2f(rain.u.uRes, w, h);
    gl.uniform2f(rain.u.uWind, 0.1, 0.02);
    gl.uniform4f(rain.u.uCol, ...(S.rainColor || [0.97, 0.985, 1, 0.46]));
    attribute(rain.a("aQ"), buffers.quad, 2);
    attribute(rain.a("aR"), buffers.seed, 4, 0, 0, 1);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, rainCount);
    gl.vertexAttribDivisor(rain.a("aR"), 0);
  }

  function draw() {
    camera();
    computeNormals();
    const w = canvas.width, h = canvas.height;
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    if (!S.rainOver) {
      gl.disable(gl.DEPTH_TEST);
      drawRain(w, h);
    }

    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    const ropes = new Float32Array(ropeGeometry());
    upload(buffers.rope, ropes);
    gl.useProgram(ropeProgram.p);
    gl.uniformMatrix4fv(ropeProgram.u.uVP, false, VP);
    gl.uniform2f(ropeProgram.u.uRes, w, h);
    gl.uniform1f(ropeProgram.u.uW, S.rope);
    gl.uniform3f(ropeProgram.u.uCol, 0.55, 0.88, 0.03);
    attribute(ropeProgram.a("aPos"), buffers.rope, 3, 32, 0);
    attribute(ropeProgram.a("aDir"), buffers.rope, 3, 32, 12);
    attribute(ropeProgram.a("aS"), buffers.rope, 2, 32, 24);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, ropes.length / 8);

    gl.useProgram(cloth.p);
    gl.uniformMatrix4fv(cloth.u.uVP, false, VP);
    gl.uniform3f(cloth.u.uEye, ...eye);
    gl.uniform1f(cloth.u.uT, time);
    gl.uniform1f(cloth.u.uRain, S.rain);
    gl.uniform1f(cloth.u.uRoof, roof);
    gl.uniform1f(cloth.u.uLit, S.lit || 1);
    gl.uniform1f(cloth.u.uE, S.eyelets);
    gl.uniform2f(cloth.u.uSize, ...sheetSize);
    gl.uniform4fv(cloth.u.uPins, pinData);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(cloth.u.uPrint, 0);
    upload(buffers.pos, P);
    upload(buffers.nor, normals);
    upload(buffers.water, W);
    attribute(cloth.a("aPos"), buffers.pos, 3);
    attribute(cloth.a("aNor"), buffers.nor, 3);
    attribute(cloth.a("aUv"), buffers.uv, 2);
    attribute(cloth.a("aWater"), buffers.water, 1);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers.index);
    gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);

    const rings = new Float32Array(pins.length * 4);
    pins.forEach((p, i) => {
      const c = point(p.k);
      rings.set([c[0], c[1] - 0.012, c[2] + (p.front ? 0.03 : 0), p.front ? 0.078 : sheetMode ? 0.07 : 0.05], i * 4);
    });
    upload(buffers.points, rings);
    gl.useProgram(eyeletProgram.p);
    gl.uniformMatrix4fv(eyeletProgram.u.uVP, false, VP);
    gl.uniform1f(eyeletProgram.u.uPx, h * 1.55);
    attribute(eyeletProgram.a("aP"), buffers.points, 4);
    gl.drawArrays(gl.POINTS, 0, pins.length);

    if (drops.length) {
      const data = new Float32Array(drops.length * 4);
      for (let i = 0; i < drops.length; i += 1) data.set([drops[i].x, drops[i].y, drops[i].z, drops[i].size], i * 4);
      upload(buffers.points, data);
      gl.depthMask(false);
      gl.useProgram(dropProgram.p);
      gl.uniformMatrix4fv(dropProgram.u.uVP, false, VP);
      gl.uniform1f(dropProgram.u.uPx, h * 2.4);
      gl.uniform4f(dropProgram.u.uCol, 0.7, 0.82, 0.92, 0.85);
      attribute(dropProgram.a("aP"), buffers.points, 4);
      gl.drawArrays(gl.POINTS, 0, drops.length);
      gl.depthMask(true);
    }

    if (S.rainOver) {
      gl.depthMask(false);
      drawRain(w, h);
      gl.depthMask(true);
    }
  }

  // The particle nearest to a point on the canvas, given in 0..1 coordinates.
  function pick(u, v) {
    if (!VP) camera();
    let best = -1;
    let bestDistance = 0.02;
    for (let k = 0; k < N; k += 2) {
      const [x, y] = project(point(k));
      const d = (x - u) ** 2 + (y - v) ** 2;
      if (d < bestDistance) {
        bestDistance = d;
        best = k;
      }
    }
    return best;
  }

  build();

  return {
    settings: S,
    pins,
    step,
    draw,
    setPrint,
    build,
    setRaise(v) { raise = v; },
    setView(v) { view = clamp01(v); },
    setRain(v) { S.rain = v; },
    setLight(v) { S.lit = v; },
    /** Screen heights of the rope, the front flap's hem and the low back edge. */
    marks() {
      camera();
      return {
        rope: project([0, S.front, zFront()])[1],
        hem: project([0, S.front - S.valance, zFront()])[1],
        low: project([0, S.back - S.sag, zBack()])[1],
        lead: project(point(pins[pins.length - 1].k))[0],
      };
    },
    setFrame(rope, low) { S.frame = { rope, low }; },
    visibleWidth,
    /** Returns once the picture is really drawn, so a frame's work can be timed. */
    finish() { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, onePixel); },
    setCamera(start, end) { S.cameraStart = start; S.cameraEnd = end; },
    resize(width, height) {
      if (canvas.width === width && canvas.height === height) return;
      canvas.width = width;
      canvas.height = height;
    },
    /** Drop the whole sheet in a crumpled heap, as it comes out of the bag. */
    heap() {
      for (let k3 = 0; k3 < N * 3; k3 += 3) {
        const x = P[k3], z = P[k3 + 2];
        P[k3] = x * 0.52 + Math.sin(z * 5.1 + x * 2.3) * 0.13;
        P[k3 + 1] = (S.ground ?? -1) + 0.12 + Math.abs(Math.sin(x * 4.3 + z * 3.1)) * 0.34;
        P[k3 + 2] = z * 0.58 + Math.sin(x * 5.7) * 0.14;
      }
      Q.set(P);
    },
    /** Screen positions of every eyelet, 0..1 from the top left. */
    corners() {
      return pins.map((p) => project(point(p.k)));
    },
    /** Push the sheet up from below, the way you empty a sagging tarp with a stick. */
    poke(u, v, force = 0.17) {
      const k = pick(u, v);
      if (k < 0) return false;
      const [x, , z] = point(k);
      for (let j = 1; j < NZ - 1; j += 1) {
        for (let i = 0; i < NX; i += 1) {
          const k3 = (j * NX + i) * 3;
          P[k3 + 1] += force * Math.exp(-((P[k3] - x) ** 2 + (P[k3 + 2] - z) ** 2) * 3.2);
        }
      }
      return true;
    },
    gust(u, force) {
      gustX = (u - 0.5) * S.width;
      gustForce = Math.max(-0.7, Math.min(0.7, force));
    },
    tie(i, instant = false) {
      const p = pins[i];
      if (!p || p.held) return;
      p.from = point(p.k);
      p.held = true;
      p.t = instant ? 1 : 0;
    },
    untie(i) {
      const p = pins[i];
      if (p) p.held = false;
    },
    destroy() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
