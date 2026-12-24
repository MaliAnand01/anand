/** Colours are written as screen colours; colour management is off for this scene. */
const common = /* glsl */ `
uniform float uTime, uMap;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
/* Night air: far things sink into the glow above the city. */
vec3 air(vec3 c, float d, float y){
  float f = (1.0 - exp(-d * 0.0052)) * (1.0 - uMap);
  vec3 low = vec3(0.300, 0.245, 0.235), high = vec3(0.090, 0.140, 0.215);
  return mix(c, mix(low, high, smoothstep(-4.0, 46.0, y)), f * 0.86);
}`;

export const buildings = {
  vertexShader: /* glsl */ `
attribute vec3 aInfo; centroid varying vec3 vWorld; varying vec3 vInfo, vN, vWN; centroid varying vec2 vFace; centroid varying float vTop, vDist; varying float vCall;
uniform vec4 uServer, uStore;
void main(){
  vec3 size = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
  vInfo = aInfo; vN = normal; vec3 p = position; vWN = normalize(mat3(instanceMatrix) * (normal / size));
  vFace = abs(normal.x) > 0.5 ? vec2((p.z + 0.5) * size.z, (p.y + 0.5) * size.y) : vec2((p.x + 0.5) * size.x, (p.y + 0.5) * size.y);
  vTop = (0.5 - p.y) * size.y;
  vec2 at = instanceMatrix[3].xz; vCall = max(step(distance(at, uServer.xy), 0.6) * uServer.z, step(distance(at, uStore.xy), 0.6) * uStore.z);
  vec4 w = instanceMatrix * vec4(p, 1.0); vWorld = w.xyz;
  vec4 mv = viewMatrix * w; vDist = -mv.z; gl_Position = projectionMatrix * mv;
}`,
  fragmentShader: common + /* glsl */ `
centroid varying vec3 vWorld; varying vec3 vInfo, vN, vWN; centroid varying vec2 vFace; centroid varying float vTop, vDist; varying float vCall;
void main(){
  float seed = vInfo.x, kind = vInfo.y; vec3 col;
  bool tower = kind > 0.5 && kind < 1.5, sea = kind > 1.5 && kind < 2.5;
  float grain = hash(floor(vFace * 9.0) + seed * 31.0), stain = hash(floor(vFace * vec2(2.2, 0.35)) + seed * 7.0);
  vec3 wall = mix(vec3(0.040, 0.050, 0.064), vec3(0.082, 0.082, 0.086), hash(vec2(seed, 2.0)));
  if (sea) wall = mix(vec3(0.150, 0.128, 0.104), vec3(0.185, 0.165, 0.140), hash(vec2(seed, 2.0)));
  wall *= 0.90 + 0.12 * grain * smoothstep(120.0, 30.0, vDist) + 0.10 * (stain - 0.5);
  vec3 eye = normalize(cameraPosition - vWorld);
  float skyward = 0.55 + 0.45 * clamp(dot(vWN, normalize(vec3(-0.30, 0.25, -0.95))), -0.6, 1.0);
  if (vN.y > 0.5) {
    /* Roofs: dark, with tanks and machinery as speckle. */
    float junk = step(0.80, hash(floor(vWorld.xz * 1.7) + seed));
    col = wall * (0.42 + 0.30 * junk) + vec3(0.010, 0.016, 0.026);
    col = mix(col, vec3(0.105, 0.16, 0.205) * (0.8 + 0.5 * seed), uMap);
    if (kind > 3.5) col = mix(vec3(0.020, 0.034, 0.030), vec3(0.075, 0.165, 0.135), uMap);
  } else if (kind > 2.5) { col = vec3(0.05, 0.06, 0.08); }
  else {
    vec2 cell = sea ? vec2(0.50, 0.74) : tower ? vec2(0.30 + 0.24 * hash(vec2(seed, 7.0)), 0.44) : vec2(0.44, 0.56);
    vec2 g = vFace / cell, id = floor(g), f = fract(g);
    float px = max(fwidth(g.x), fwidth(g.y));
    float r = hash(id + seed * 91.7), floorOn = step(0.93, hash(vec2(id.y, seed * 37.0))) * float(tower);
    float share = sea ? 0.55 : mix(0.18, 0.52, hash(vec2(seed, 5.0)));
    float wide = hash(floor(id / vec2(3.0, 1.0)) + seed * 53.0);
    float on = max(step(1.0 - share, mix(wide, hash(id + seed * 53.0), 0.55)), floorOn * step(0.12, r));
    on = max(on, vCall * step(hash(id.yy + 3.0) * 0.6, vCall));
    vec2 e = vec2(px) + 0.03; vec4 b = tower ? vec4(0.07, 0.93, 0.16, 0.95) : vec4(0.22, 0.78, 0.26, 0.80);
    float pane = smoothstep(b.x - e.x, b.x + e.x, f.x) * smoothstep(b.y + e.x, b.y - e.x, f.x) * smoothstep(b.z - e.y, b.z + e.y, f.y) * smoothstep(b.w + e.y, b.w - e.y, f.y);
    /* A lit room: lamp near the ceiling, sometimes a curtain, every one a different brightness. */
    float tint = hash(id.yx + seed * 11.0), power = 0.26 + 1.6 * pow(hash(id + 3.1), 2.0);
    vec3 glow = tint < 0.50 ? vec3(1.0, 0.70, 0.42) : tint < 0.84 ? vec3(1.0, 0.86, 0.70) : vec3(0.74, 0.88, 1.0);
    float room = (0.45 + 0.75 * f.y) * (1.0 - 0.55 * step(0.62, hash(id + 8.8)) * step(f.x, 0.3 + 0.4 * r));
    float far = smoothstep(0.45, 1.3, px);
    vec3 lit = mix(glow * on * pane * power * room * 1.25, glow * vec3(0.92, 0.86, 0.80) * share * 0.42 * (0.5 + hash(id)), far);
    /* Glass mirrors the sky; concrete only takes a little of it. */
    float graze = pow(clamp(1.0 - dot(eye, vWN), 0.0, 1.0), 3.0);
    vec3 mirror = mix(vec3(0.040, 0.066, 0.104), vec3(0.200, 0.245, 0.320), smoothstep(-0.2, 0.7, vWorld.y / 60.0)) * (0.45 + 0.9 * graze) * skyward;
    float slab = 1.0 - 0.35 * smoothstep(0.10, 0.02, f.y) * (1.0 - far);
    float street = exp(-max(vWorld.y - 0.3, 0.0) * (sea ? 0.42 : 0.62));
    col = wall * skyward * slab * (0.75 + 0.30 * smoothstep(0.0, 30.0, vWorld.y));
    col = mix(col, mirror * (0.8 + 0.4 * r), pane * (tower ? 0.85 : 0.6) * (1.0 - on) * (1.0 - far * 0.6));
    col += vec3(0.46, 0.27, 0.12) * street * (sea ? 0.80 : 0.45) * (0.7 + 0.3 * grain);
    col *= 0.72 + 0.28 * smoothstep(0.0, 0.5, vTop);
    col += lit * (1.0 - uMap * 0.8);
    col += vec3(1.0, 0.72, 0.42) * vCall * pane * 1.1;
    if (tower && hash(vec2(seed, 13.0)) > 0.78) col += mix(vec3(0.85, 0.62, 0.40), vec3(0.42, 0.62, 0.80), step(0.5, hash(vec2(seed, 17.0)))) * smoothstep(0.5, 0.0, vTop) * 0.55;
    col = mix(col, wall * 1.1, uMap * 0.75);
  }
  gl_FragColor = vec4(clamp(air(col, max(vDist, 0.0), vWorld.y), 0.0, 1.7), 1.0);
}`,
};

export const ground = {
  vertexShader: `varying vec3 vW; varying float vD; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mv = viewMatrix * w; vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: common + `varying vec3 vW; varying float vD; void main(){ gl_FragColor = vec4(air(mix(vec3(0.05, 0.055, 0.07), vec3(0.035, 0.065, 0.09), uMap), vD, 0.0), 1.0); }`,
};

export const streets = {
  vertexShader: `attribute float aMain; varying float vMain, vD; varying vec2 vUv; void main(){ vUv = uv; vMain = aMain; vec4 mv = viewMatrix * instanceMatrix * vec4(position, 1.0); vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: common + `varying float vMain, vD; varying vec2 vUv; void main(){
    float across = 1.0 - abs(vUv.y - 0.5) * 2.0;
    vec3 night = vec3(0.62, 0.35, 0.13) * (0.45 + 0.4 * vMain) * smoothstep(0.0, 0.7, across);
    vec3 plan = mix(vec3(0.165, 0.245, 0.30), vec3(0.30, 0.39, 0.43), vMain);
    gl_FragColor = vec4(air(mix(night, plan, uMap), vD, 0.0), 1.0); }`,
};

export const drive = {
  vertexShader: `attribute vec2 aAlong; varying vec2 vA; varying float vD; void main(){ vA = aAlong; vec4 mv = modelViewMatrix * vec4(position, 1.0); vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: common + `varying vec2 vA; varying float vD; void main(){
    float pool = 0.62 + 0.38 * cos(vA.x * 1.5707963);
    pool = mix(pool, 0.62, smoothstep(0.4, 1.2, fwidth(vA.x)));
    vec3 c;
    if (vA.y < 0.14) c = vec3(0.98, 0.66, 0.33) * (0.35 + 0.6 * pool);            /* sea wall */
    else if (vA.y < 0.34) c = vec3(0.80, 0.50, 0.23) * (0.3 + 0.7 * pool);        /* promenade */
    else { c = vec3(0.46, 0.27, 0.12) * (0.25 + 0.65 * pool); float mid = abs(vA.y - 0.67); c += vec3(0.7, 0.5, 0.3) * smoothstep(0.022, 0.006, mid) * 0.5; }
    gl_FragColor = vec4(air(c, vD, 0.0), 1.0); }`,
};

/** Round lights that always face the camera. Lamps stay put; cars move along the coast or a street. */
export const lights = {
  vertexShader: /* glsl */ `
uniform float uTime, uScale, uMap; uniform sampler2D uCoast;
attribute vec3 aEnd; attribute vec4 aLight; attribute vec3 aTint;
varying vec3 vTint; varying float vCore;
void main(){
  /* aLight: size, speed, offset, kind (0 lamp, 1 coast car, 3 blinking beacon) */
  vec3 p = position; float fade = 1.0, k = fract(aLight.z + uTime * aLight.y);
  if (aLight.w > 2.5) fade = 0.25 + 0.75 * pow(0.5 + 0.5 * sin(uTime * 2.2 + aLight.z * 40.0), 4.0);
  else if (aLight.w > 0.5) { vec4 c = texture2D(uCoast, vec2(k, 0.5)); vec2 n = normalize(c.zw); p = vec3(c.x + n.x * aEnd.x, 0.8, c.y + n.y * aEnd.x) + vec3(-n.y, 0.0, n.x) * 0.9; fade = smoothstep(0.0, 0.03, k) * smoothstep(1.0, 0.97, k); }
  else fade = 1.0 - uMap * 0.6;
  vec4 mv = modelViewMatrix * vec4(p, 1.0); float d = -mv.z;
  float size = aLight.x * uScale / d; if (aLight.w > 0.5 && aLight.w < 1.5) { float far = smoothstep(34.0, 105.0, d); size *= 0.3 + 0.7 * far; fade *= 0.35 + 0.65 * far; } if (aLight.w < 0.5) size = max(size * (0.42 + 0.58 * smoothstep(24.0, 80.0, d)), uScale * 0.0052);
  vTint = aTint * fade * exp(-d * 0.0018) * clamp(size / 1.6, 0.35, 1.0); vCore = smoothstep(4.0, 22.0, size);
  gl_PointSize = clamp(size, 1.6, 90.0); gl_Position = projectionMatrix * mv;
}`,
  fragmentShader: `varying vec3 vTint; varying float vCore; void main(){
    float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard;
    float halo = pow(1.0 - r, 2.6) * 0.75, core = smoothstep(0.24, 0.10, r);
    float a = mix(1.0 - r * 0.6, halo + core, vCore);
    gl_FragColor = vec4(mix(vTint, vec3(1.0, 0.95, 0.86) * max(vTint.r, vTint.g), core * vCore * 0.8) * a, 1.0); }`,
};

export const sky = {
  vertexShader: `varying vec3 vP; void main(){ vP = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`,
  fragmentShader: common + /* glsl */ `varying vec3 vP;
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.0-15.0)+10.0); return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float soft(vec2 p){ return n(p) * 0.56 + n(p * 2.1 + 4.7) * 0.28 + n(p * 4.3 + 1.9) * 0.14; }
float cloud(vec2 p){ const mat2 t = mat2(1.6, 1.2, -1.2, 1.6); float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * n(p); p = t * p + 4.7; a *= 0.5; } return v; }
/* Blue hour: a deep, nearly clear sky, thin high cloud, and the glow of the city sitting on the horizon. */
void main(){
  vec3 d = normalize(vP); float h = max(d.y, 0.0), west = 0.35 + 0.65 * pow(max(dot(normalize(d.xz), normalize(vec2(-0.38, -0.92))), 0.0), 5.0);
  vec3 c = mix(vec3(0.200, 0.262, 0.350), vec3(0.062, 0.118, 0.215), smoothstep(0.0, 0.19, h));
  c = mix(c, vec3(0.018, 0.042, 0.105), smoothstep(0.11, 0.42, h));
  c += vec3(0.560, 0.270, 0.085) * exp(-h * 17.0) * west + vec3(0.120, 0.060, 0.045) * exp(-h * 7.0) * west;
  vec2 far = d.xz / (h + 0.14); far = vec2(dot(far, vec2(0.92, -0.38)), dot(far, vec2(0.38, 0.92))) * vec2(0.50, 0.95) + vec2(uTime * 0.006, 0.0);
  vec2 bend = vec2(n(far * 0.9 + 2.0), n(far * 0.9 + 9.0)) - 0.5;
  float body = cloud(far + bend * 1.3), veil = smoothstep(0.37, 0.66, body) * smoothstep(0.0, 0.10, h);
  vec3 lit = mix(vec3(0.098, 0.128, 0.190), vec3(0.560, 0.330, 0.245), exp(-h * 8.0) * west) * (0.72 + 0.75 * clamp((soft(far + bend * 1.3) - soft(far + bend * 1.3 + vec2(0.05, 0.22))) * 3.0 + 0.3, 0.0, 1.0));
  vec2 g = vec2(atan(d.x, -d.z), d.y) * 120.0, id = floor(g), o = vec2(hash(id), hash(id + 7.3)) * 0.7 + 0.15; float pick = hash(id + 19.1);
  c += vec3(0.80, 0.88, 1.0) * step(0.93, pick) * smoothstep(0.085, 0.0, length(fract(g) - o)) * smoothstep(0.12, 0.30, h) * (0.35 + 0.65 * hash(id + 4.0)) * (1.0 - veil);
  c = mix(c, lit, veil * 0.78);
  gl_FragColor = vec4(c, 1.0); }`,
};

/** The sea: a real mirror of the scene, broken up by moving ripples and by the visitor's cursor. */
export const water = {
  name: "Sea",
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uTime: { value: 0 }, uMap: { value: 0 }, uTouch: { value: null }, uGlow: { value: null } },
  vertexShader: `uniform mat4 textureMatrix; varying vec4 vR; varying vec3 vW; void main(){ vR = textureMatrix * vec4(position, 1.0); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: common + /* glsl */ `
uniform sampler2D tDiffuse; uniform vec3 uTouch[10]; uniform vec3 uGlow; varying vec4 vR; varying vec3 vW;
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
void main(){
  vec2 p = vW.xz; float d = distance(cameraPosition, vW), near = exp(-d * 0.012);
  vec2 q = p * vec2(0.42, 1.15);
  float a = n(q + vec2(uTime * 0.35, uTime * 0.6)) - 0.5, b = n(q * 2.3 - vec2(uTime * 0.7, uTime * 0.35) + 9.0) - 0.5, c = n(p * vec2(0.09, 0.24) + uTime * 0.13) - 0.5;
  float ring = 0.0, crest = 0.0;
  for (int i = 0; i < 10; i++) { float age = uTime - uTouch[i].z; if (age < 0.0 || age > 4.0) continue;
    float r = distance(p, uTouch[i].xy), front = age * 5.2, w = exp(-pow((r - front) * 0.85, 2.0)) * exp(-age * 1.1);
    ring += sin((r - front) * 3.4) * w; crest += w; }
  float e = n(p * vec2(2.3, 6.1) + uTime * vec2(0.9, 1.3)) - 0.5;
  vec2 off = vec2(a * 0.26 + b * 0.30 + e * 0.34 + c * 0.16, a * 0.7 + b * 0.8 + e * 0.8 + c * 0.7);
  vec2 uv = vR.xy / vR.w; float amp = 0.006 + 0.022 * near;
  uv += off * vec2(amp * 0.55, amp * 1.5) + ring * vec2(0.012, 0.03) * (0.35 + near);
  uv = clamp(uv, 0.004, 0.996);
  /* Smear upwards and downwards: lights on water draw long streaks. */
  vec3 col = vec3(0.0); float sum = 0.0, reach = 0.022 + 0.075 * near;
  float j = hash(gl_FragCoord.xy + fract(uTime)) - 0.5;
  for (int i = 0; i < 7; i++) { float t = (float(i) - 3.0 + j) / 3.0, w = 1.0 - abs(t) * 0.55; col += texture2D(tDiffuse, clamp(vec2(uv.x + t * off.x * 0.006, uv.y + t * reach), 0.004, 0.996)).rgb * w; sum += w; }
  col /= sum;
  float graze = 1.0 - clamp((cameraPosition.y - vW.y) / d, 0.0, 1.0);
  col = mix(col, col * vec3(1.02, 0.80, 0.58), smoothstep(0.34, 0.9, col.b));
  col *= mix(0.30, 0.98, pow(graze, 5.0));
  col = col * vec3(0.92, 0.98, 1.0) + vec3(0.003, 0.009, 0.015);
  col += vec3(0.020, 0.032, 0.044) * smoothstep(0.05, 0.55, a * 0.6 + b * 0.6 + e * 0.7) * near;
  col += vec3(1.0, 0.66, 0.34) * (crest * 0.10 + max(ring, 0.0) * 0.30);
  col += vec3(0.95, 0.60, 0.30) * exp(-distance(p, uGlow.xy) * 0.17) * uGlow.z * (0.07 + 0.30 * smoothstep(0.05, 0.4, a + b));
  gl_FragColor = vec4(mix(col, vec3(0.02, 0.055, 0.08), uMap), 1.0); }`,
};

export const sign = {
  vertexShader: `varying vec3 vN, vP; void main(){ vN = normal; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: common + `uniform float uOn, uFade; varying vec3 vN, vP; void main(){
    vec3 face = mix(vec3(0.10, 0.10, 0.11), vec3(1.02, 0.965, 0.86), uOn), edge = mix(vec3(0.04, 0.04, 0.05), vec3(0.30, 0.22, 0.16), uOn);
    gl_FragColor = vec4(mix(edge * (0.7 + 0.3 * abs(vN.y)), face, step(0.9, vN.z)), uFade); }`,
};
export const halo = {
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform sampler2D uTex; uniform float uOn, uFade; varying vec2 vUv; void main(){ float a = texture2D(uTex, vUv).r; gl_FragColor = vec4(vec3(1.0, 0.66, 0.38) * a * uOn * uFade * 0.34, 1.0); }`,
};

/** Cars, buses and boats: painted, lit by the lamps above and the glow of the city. */
const painted = /* glsl */ `
varying vec3 vN, vC; varying float vGlow, vD, vY;
void main(){
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
  float up = max(n.y, 0.0), side = 0.5 + 0.5 * dot(n, normalize(vec3(-0.35, 0.1, 0.75)));
  vec3 light = vec3(0.10, 0.125, 0.165) + vec3(0.78, 0.60, 0.40) * up * 0.62 * exp(-max(vY - 2.0, 0.0) * 0.12) + vec3(0.40, 0.33, 0.27) * side * 0.42;
  vec3 paint = mix(vec3(dot(vC, vec3(0.3, 0.6, 0.1))), vC, 0.58);
  vec3 c = mix(paint * light, vC * 1.35, vGlow);
  gl_FragColor = vec4(clamp(air(c, max(vD, 0.0), vY), 0.0, 1.7), 1.0); }`;
export const boats = {
  vertexShader: `attribute vec4 aCol; varying vec3 vN, vC; varying float vGlow, vD, vY; void main(){ vN = mat3(modelMatrix) * normal; vC = aCol.rgb; vGlow = step(2.5, aCol.a); vec4 w = modelMatrix * vec4(position, 1.0); vY = w.y; vec4 mv = viewMatrix * w; vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: common + painted,
};
export const posts = { ...boats, vertexShader: boats.vertexShader.replace("mat3(modelMatrix) * normal", "mat3(instanceMatrix) * normal").replace("modelMatrix * vec4(position", "instanceMatrix * vec4(position") };
const drives = /* glsl */ `
uniform float uTime, uMap; uniform sampler2D uCoast;
attribute vec4 aCol, aGo, aWay; attribute vec3 aPaint, aRoof;
/* aGo: lane, speed, offset, size. aWay: start and end of a street, or zeros for Marine Drive. */
vec4 ride(vec3 p, out vec2 ahead){
  float k = fract(aGo.z + uTime * aGo.y), ends = smoothstep(0.0, 0.04, k) * smoothstep(1.0, 0.96, k); vec2 at; float y = 0.42;
  if (dot(aWay, aWay) > 0.0) { ahead = normalize(aWay.zw - aWay.xy); at = mix(aWay.xy, aWay.zw, k) + vec2(-ahead.y, ahead.x) * aGo.x; y = 0.33; }
  else { vec4 c = texture2D(uCoast, vec2(k, 0.5)); vec2 n = normalize(c.zw); ahead = vec2(n.y, -n.x) * sign(aGo.y); at = c.xy + n * aGo.x; }
  p *= aGo.w * ends; vec2 side = vec2(-ahead.y, ahead.x);
  return vec4(at.x + ahead.x * p.x + side.x * p.z, y + p.y, at.y + ahead.y * p.x + side.y * p.z, 1.0); }`;
export const cars = {
  vertexShader: drives + `varying vec3 vN, vC; varying float vGlow, vD, vY; void main(){ vec2 a; vec4 w = ride(position, a); vec2 s = vec2(-a.y, a.x);
    vN = vec3(a.x * normal.x + s.x * normal.z, normal.y, a.y * normal.x + s.y * normal.z); vC = aCol.a > 2.5 ? aCol.rgb : aCol.a > 1.5 ? aRoof : aCol.a > 0.5 ? aPaint : aCol.rgb; vGlow = step(2.5, aCol.a);
    vY = w.y; vec4 mv = viewMatrix * w; vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: common + painted,
};
export const beams = {
  vertexShader: drives + `varying float vS; void main(){ vec2 a; vec4 mv = viewMatrix * ride(position, a); vS = aCol.r * exp(mv.z * 0.006); gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `uniform float uMap; varying float vS; void main(){ gl_FragColor = vec4(vec3(1.0, 0.86, 0.62) * vS * vS * (0.62 - 0.3 * uMap), 1.0); }`,
};

/** The last step, like developing film: soft highlights, a cool shadow, a little grain and darker corners. */
export const film = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uMap: { value: 0 }, uMood: { value: 0 } },
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: /* glsl */ `uniform sampler2D tDiffuse; uniform float uTime, uMap, uMood; varying vec2 vUv;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main(){
  vec3 c = max(texture2D(tDiffuse, vUv).rgb, 0.0);
  c *= 1.14; vec3 over = max(c - 0.72, 0.0); c = min(c, 0.72) + over / (1.0 + over * 2.2);
  float l = dot(c, vec3(0.3, 0.59, 0.11));
  c += vec3(-0.004, 0.001, 0.009) * (1.0 - smoothstep(0.0, 0.35, l));
  vec2 q = vUv - 0.5; c *= 1.0 - dot(q, q) * 0.46 * (1.0 - uMap);
  /* The city goes dark before Atmos arrives: lights last, down to that section's own black. */
  c = mix(c, vec3(0.047, 0.047, 0.071), clamp(uMood * (1.5 - 0.5 * smoothstep(0.1, 0.7, l)), 0.0, 1.0));
  c += (h(gl_FragCoord.xy + fract(uTime * 7.0) * 61.0) - 0.5) * 0.020 * (1.0 - l * 0.6);
  gl_FragColor = vec4(c, 1.0); }`,
};

/** A request on its way: a bright head with a fading tail, on an arc between two places. */
export const signal = {
  vertexShader: `attribute float aBack; uniform vec3 uA, uB; uniform float uGo, uScale, uFade; varying float vS;
void main(){ float k = uGo - aBack * 0.55, t = clamp(k, 0.0, 1.0); vec3 m = (uA + uB) * 0.5 + vec3(0.0, 7.0 + distance(uA, uB) * 0.13, 0.0);
  vec3 p = mix(mix(uA, m, t), mix(m, uB, t), t); vec4 mv = viewMatrix * vec4(p, 1.0);
  vS = step(0.0, k) * step(k, 1.0) * pow(1.0 - aBack, 1.7) * uFade; float head = smoothstep(0.02, 0.0, aBack);
  gl_PointSize = clamp((0.55 + 0.7 * (1.0 - aBack) + head * 2.0) * uScale / -mv.z, 1.5, 60.0) * step(0.001, vS); gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `varying float vS; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard; gl_FragColor = vec4(mix(vec3(0.35, 0.75, 1.0), vec3(1.0, 1.0, 1.0), vS * vS) * pow(1.0 - r, 1.5) * vS * 1.5, 1.0); }`,
};
