/* ==========================================================================
   Custom GLSL Shaders — Thermal Digital Twin, Data Flows, Galaxy & Portrait
   ========================================================================== */

/* Shared GLSL simplex-like value noise (fast & artifact-free) */
const NOISE_GLSL = /* glsl */ `
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += amp * vnoise(p);
    p = rot * p * 2.03 + vec2(11.7, 5.2);
    amp *= 0.5;
  }
  return v;
}
`;

/* ------------------------------------------------------------------------
   1. Volumetric Heat-Shimmer & Steam Wake Particles (Act I / Hero)
   ------------------------------------------------------------------------ */
export const STEAM_VERT = /* glsl */ `
attribute float aSeed;
attribute float aSize;
uniform float uTime;
uniform float uOpacity;
uniform float uPixelRatio;
uniform vec2 uMouse;
varying float vAlpha;
varying float vHeat;

void main() {
  vec3 p = position;
  float cycle = fract(uTime * (0.09 + aSeed * 0.08) + aSeed);
  // Particles drift gently forward-outward from turbine exhaust
  p.z += (cycle - 0.5) * 6.5;
  float swirl = uTime * (0.45 + aSeed * 0.35) + aSeed * 6.2831;
  float rad = 1.65 + cycle * 2.4 + sin(swirl) * 0.35;
  float angle = aSeed * 6.2831 + cycle * 1.45;
  p.x = cos(angle) * rad + uMouse.x * cycle * 0.7;
  p.y = sin(angle) * rad + uMouse.y * cycle * 0.55;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = aSize * uPixelRatio * (18.0 / max(1.0, -mv.z));

  vAlpha = sin(cycle * 3.1415926) * uOpacity;
  vHeat = 1.0 - cycle;
}
`;

export const STEAM_FRAG = /* glsl */ `
varying float vAlpha;
varying float vHeat;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float soft = pow(1.0 - d * 2.0, 2.2);
  vec3 cool = vec3(0.42, 0.62, 0.92);
  vec3 hot  = vec3(0.96, 0.56, 0.22);
  vec3 col  = mix(cool, hot, smoothstep(0.15, 0.92, vHeat));
  gl_FragColor = vec4(col, soft * vAlpha * 0.72);
}
`;

/* ------------------------------------------------------------------------
   2. GPU-Driven Thermal Furnace Field (Act IV — Interactive ML Surface)
   ------------------------------------------------------------------------ */
export const THERMAL_VERT = /* glsl */ `
uniform float uTime;
uniform float uLoad;      // 0.0 (50%) -> 1.0 (100%)
uniform float uAfr;       // 0.0 (1.05 rich) -> 1.0 (1.35 lean)
uniform float uRisk;      // 0.0 -> 1.0 clinker risk
uniform float uOpacity;
varying float vHeight;
varying float vSpike;
varying vec2 vUv;
${NOISE_GLSL}

void main() {
  vUv = uv;
  vec3 p = position;

  // Base convective turbulence scaled by boiler load & excess air
  vec2 np = uv * 3.8 + vec2(uTime * 0.14, -uTime * 0.09);
  float wave = fbm(np) * 1.15 + sin(uv.x * 7.0 + uTime * 0.9) * 0.16;

  // Thermal envelope shift: high load + rich AFR raises furnace energy
  float energy = 0.55 + uLoad * 0.75 + (1.0 - uAfr) * 0.45;
  float dome = sin(uv.x * 3.14159) * sin(uv.y * 3.14159);
  float h = (wave * energy * (0.45 + dome * 0.95));

  // Localized catalytic clinker hotspot ridge (top-right quadrant)
  float dist = length(uv - vec2(0.68, 0.38));
  float spike = exp(-dist * dist * 24.0) * (uRisk * 1.48 + 0.14) * (0.88 + 0.12 * sin(uTime * 3.8));
  h += spike;

  p.z = h * 0.68 - 0.55;
  vHeight = clamp(h / 1.95, 0.0, 1.0);
  vSpike = smoothstep(0.16, 0.72, spike);

  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`;

export const THERMAL_FRAG = /* glsl */ `
uniform float uOpacity;
uniform float uTime;
varying float vHeight;
varying float vSpike;
varying vec2 vUv;

void main() {
  // Scientific ironbow / molten-copper thermal ramp (no cream/white blowout)
  vec3 c0 = vec3(0.05, 0.06, 0.11); // obsidian
  vec3 c1 = vec3(0.12, 0.24, 0.52); // cool slate cobalt
  vec3 c2 = vec3(0.58, 0.20, 0.07); // dark ember
  vec3 c3 = vec3(0.88, 0.44, 0.12); // rich molten copper
  vec3 c4 = vec3(0.96, 0.60, 0.18); // vivid amber peak
  vec3 cAlert = vec3(0.96, 0.14, 0.14); // unmistakable crimson clinker ridge

  vec3 col = mix(c0, c1, smoothstep(0.0, 0.26, vHeight));
  col = mix(col, c2, smoothstep(0.22, 0.52, vHeight));
  col = mix(col, c3, smoothstep(0.48, 0.80, vHeight));
  col = mix(col, c4, smoothstep(0.78, 1.00, vHeight));

  // Strong crimson clinker spike so the anomaly reads crisply even at 96% risk
  float pulse = 0.78 + 0.22 * sin(uTime * 5.0);
  col = mix(col, cAlert, smoothstep(0.08, 0.62, vSpike) * 0.86 * pulse);

  // Crisp subtle iso-thermal contour rings
  float iso = abs(fract(vHeight * 14.0) - 0.5);
  float line = 1.0 - smoothstep(0.0, 0.055, iso);
  col += vec3(0.92, 0.68, 0.36) * line * 0.14;

  // Hard ceiling keeps ACES + Bloom crisp and rich
  col = min(col, vec3(0.96, 0.64, 0.30) + vec3(0.08, -0.35, -0.22) * vSpike);

  // Soft edge fade into obsidian void
  float edge = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x)
             * smoothstep(0.0, 0.12, vUv.y) * smoothstep(1.0, 0.88, vUv.y);

  gl_FragColor = vec4(col, edge * uOpacity * 0.94);
}
`;

/* Hovering ML Predicted Wireframe Mesh (tracks furnace tightly!) */
export const PRED_VERT = /* glsl */ `
uniform float uTime;
uniform float uLoad;
uniform float uAfr;
uniform float uRisk;
varying vec2 vUv;
varying float vErr;
${NOISE_GLSL}

void main() {
  vUv = uv;
  vec3 p = position;
  vec2 np = uv * 3.8 + vec2(uTime * 0.14, -uTime * 0.09);
  float wave = fbm(np) * 1.15 + sin(uv.x * 7.0 + uTime * 0.9) * 0.16;
  float energy = 0.55 + uLoad * 0.75 + (1.0 - uAfr) * 0.45;
  float dome = sin(uv.x * 3.14159) * sin(uv.y * 3.14159);
  float h = (wave * energy * (0.45 + dome * 0.95));

  float dist = length(uv - vec2(0.68, 0.38));
  float spike = exp(-dist * dist * 24.0) * (uRisk * 1.48 + 0.14) * (0.88 + 0.12 * sin(uTime * 3.8));
  h += spike;

  // Deviation subtly expands when AFR drifts away from optimal 1.18 (normalized ~0.433)
  float driftAmt = abs(uAfr - 0.433) * 0.32 + 0.045;
  float predErr = sin(uv.x * 16.0 + uv.y * 11.0) * driftAmt;
  p.z = (h + predErr) * 0.68 - 0.55 + 0.08; // hover cleanly above actual surface
  vErr = abs(predErr);

  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`;

export const PRED_FRAG = /* glsl */ `
uniform float uOpacity;
varying vec2 vUv;
varying float vErr;

void main() {
  float edge = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x)
             * smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.86, vUv.y);
  vec3 emerald = vec3(0.20, 0.88, 0.62);
  vec3 amber   = vec3(0.95, 0.62, 0.25);
  vec3 col = mix(emerald, amber, clamp(vErr * 4.2, 0.0, 1.0));
  gl_FragColor = vec4(col, edge * uOpacity * 0.52);
}
`;

/* ------------------------------------------------------------------------
   3. Vector Embedding RAG Galaxy (Act V — 1,500 Glowing Shimmering Nodes)
   ------------------------------------------------------------------------ */
export const GALAXY_VERT = /* glsl */ `
attribute vec3 aColor;
attribute float aSize;
attribute float aCluster;
attribute float aPhase;
uniform float uTime;
uniform float uOpacity;
uniform float uActiveCluster; // -1 none, 0/1/2 highlights winning cluster
uniform float uPixelRatio;
varying vec3 vColor;
varying float vAlpha;

void main() {
  vec3 p = position;
  float wobble = sin(uTime * 0.65 + aPhase) * 0.08;
  p.y += wobble;
  p.x += cos(uTime * 0.52 + aPhase) * 0.05;

  float match = 1.0 - step(0.3, abs(aCluster - uActiveCluster));
  float hasActive = step(-0.5, uActiveCluster);
  float boost = mix(1.0, mix(0.42, 1.85, match), hasActive);

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = aSize * boost * uPixelRatio * (28.0 / max(1.0, -mv.z));

  vColor = mix(aColor, vec3(1.0, 0.94, 0.82), match * hasActive * 0.25);
  vAlpha = uOpacity * mix(0.82, mix(0.26, 1.0, match), hasActive);
}
`;

export const GALAXY_FRAG = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float core = exp(-d * d * 18.0);
  float halo = pow(1.0 - d * 2.0, 2.0) * 0.45;
  gl_FragColor = vec4(vColor * (1.0 + core * 0.65), (core + halo) * vAlpha);
}
`;

/* ------------------------------------------------------------------------
   4. Interactive Thermal-Contour Studio Portrait Shader (Act VI / Profile)
   Transforms Pavan's isolated portrait into obsidian-copper topographic relief
   that dissolves smoothly into full natural color under cursor spotlight!
   ------------------------------------------------------------------------ */
export const PORTRAIT_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const PORTRAIT_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D uTex;
uniform vec2 uMouse;      // normalized 0..1
uniform float uHover;     // 0..1 smooth hover reveal
uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uImgSize;
varying vec2 vUv;

float luma(vec3 c) {
  return dot(c, vec3(0.299, 0.587, 0.114));
}

void main() {
  // Object-fit: cover aspect mapping (exact framing, zero stretching)
  float canvasAspect = uResolution.x / max(1.0, uResolution.y);
  float imgAspect = uImgSize.x / max(1.0, uImgSize.y);
  vec2 uv = vUv;
  if (canvasAspect > imgAspect) {
    float scale = imgAspect / canvasAspect;
    uv.y = (uv.y - 0.5) * scale + 0.5;
  } else {
    float scale = canvasAspect / imgAspect;
    uv.x = (uv.x - 0.5) * scale + 0.5;
  }

  // Gentle tactile parallax shift following mouse
  vec2 shift = (uMouse - 0.5) * 0.018 * uHover;
  vec2 sampleUv = clamp(uv - shift, 0.0, 1.0);

  vec3 realCol = texture2D(uTex, sampleUv).rgb;
  float l = luma(realCol);

  // Subtle luminance-driven topographic iso-contour lines
  float elev = l + sin(sampleUv.y * 28.0 + uTime * 0.35) * 0.012;
  float bands = abs(fract(elev * 13.0) - 0.5);
  float contour = 1.0 - smoothstep(0.0, 0.048, bands);

  // Edge/silhouette boost via small Sobel-like luma diff
  vec2 texel = 1.0 / max(uImgSize, vec2(1.0));
  float lx = luma(texture2D(uTex, sampleUv + vec2(texel.x * 2.0, 0.0)).rgb);
  float ly = luma(texture2D(uTex, sampleUv + vec2(0.0, texel.y * 2.0)).rgb);
  float edge = clamp(length(vec2(l - lx, l - ly)) * 9.0, 0.0, 1.0);

  // Resting stylized obsidian-copper editorial thermal topographic relief
  vec3 darkBg = vec3(0.032, 0.036, 0.048);
  vec3 midTone = vec3(0.28, 0.20, 0.15);
  vec3 copper = vec3(0.95, 0.56, 0.24);
  vec3 emerald = vec3(0.22, 0.88, 0.64);

  vec3 styled = mix(darkBg, midTone, smoothstep(0.06, 0.56, l));
  styled = mix(styled, copper, smoothstep(0.42, 0.94, l) * 0.92);
  // Strong crisp elevation contours across face & polo ridges
  styled += copper * contour * smoothstep(0.06, 0.58, l) * 0.48;
  styled += emerald * edge * smoothstep(0.07, 0.38, l) * 0.28;

  // Strong editorial thermal sculpture at rest while keeping Pavan immediately recognizable
  vec3 basePortrait = mix(realCol * 0.86, styled, 0.62);

  // Interactive cursor thermal-reveal spotlight -> crisp 100% natural color portrait
  vec2 aspectFix = vec2(canvasAspect, 1.0);
  float d = length((vUv - uMouse) * aspectFix);
  float spot = smoothstep(0.44, 0.08, d) * uHover;
  vec3 finalCol = mix(basePortrait, realCol * 1.04, clamp(spot, 0.0, 1.0));

  // Razor-sharp glowing thermal scan aperture ring around cursor
  float ring = exp(-pow((d - 0.26) * 44.0, 2.0)) * uHover * 0.68;
  finalCol += mix(copper, emerald, 0.35) * ring;

  // Gentle editorial vignette
  float vig = smoothstep(0.92, 0.28, length((vUv - 0.5) * vec2(1.05, 1.15)));
  finalCol *= mix(0.68, 1.0, vig);

  gl_FragColor = vec4(finalCol, 1.0);
}
`;

/* ------------------------------------------------------------------------
   5. Liquid Delta Lake Reservoir Shader (Act III — 3D Ripple Surface)
   ------------------------------------------------------------------------ */
export const LAKE_VERT = /* glsl */ `
uniform float uTime;
uniform vec2 uImpacts[3];
varying float vRipple;
varying float vCenterGlow;
varying vec2 vPos;
${NOISE_GLSL}

void main() {
  vec3 p = position;
  vec2 xz = p.xy; // Plane lies in XY, rotated -PI/2 around X into XZ world
  float r = length(xz);

  // Subtle ambient liquid swell
  float swell = sin(r * 3.8 - uTime * 1.45) * 0.045 * smoothstep(3.4, 0.4, r);
  swell += (fbm(xz * 0.85 + uTime * 0.12) - 0.5) * 0.05;

  // 3 localized splashdown impact ripples from IEX / MERIT / NPP streams
  float impactSum = 0.0;
  for (int i = 0; i < 3; i++) {
    float d = length(xz - uImpacts[i]);
    float ring = sin(d * 11.5 - uTime * 4.4 + float(i) * 2.1);
    float env = exp(-d * 1.25);
    impactSum += ring * env * 0.095;
  }

  // Central curated Delta prism pulse
  float centerWave = sin(r * 8.5 - uTime * 2.6) * exp(-r * 0.72) * 0.085;

  p.z += swell + impactSum + centerWave;
  vRipple = clamp(abs(impactSum) * 6.5 + abs(centerWave) * 4.5, 0.0, 1.0);
  vCenterGlow = exp(-r * 0.92);
  vPos = xz;

  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`;

export const LAKE_FRAG = /* glsl */ `
uniform float uTime;
uniform float uOpacity;
uniform vec2 uImpacts[3];
varying float vRipple;
varying float vCenterGlow;
varying vec2 vPos;

void main() {
  float r = length(vPos);
  if (r > 3.30) discard;

  // Deep obsidian mirror-glass reservoir base
  vec3 abyss   = vec3(0.028, 0.036, 0.056);
  vec3 steel   = vec3(0.18, 0.30, 0.52);
  vec3 copper  = vec3(0.92, 0.52, 0.20);
  vec3 emerald = vec3(0.20, 0.84, 0.60);

  vec3 col = mix(abyss, steel, smoothstep(3.2, 0.4, r) * 0.32);

  // Subtle concentric caustic shimmer rings
  float ring = pow(0.5 + 0.5 * sin(r * 10.0 - uTime * 2.2), 6.0) * smoothstep(3.3, 0.5, r);
  col += steel * ring * 0.24;

  // Glowing copper splash rings at the 3 data intake impact zones
  for (int i = 0; i < 3; i++) {
    float d = length(vPos - uImpacts[i]);
    float flash = exp(-d * 2.4);
    float splashRing = pow(0.5 + 0.5 * sin(d * 13.0 - uTime * 4.4 + float(i) * 2.1), 8.0) * exp(-d * 0.9);
    vec3 tint = (i == 1) ? vec3(0.48, 0.68, 0.98) : copper;
    col += tint * (flash * 0.42 + splashRing * 0.72);
  }

  // Serene emerald aura directly beneath the central Delta crystal
  col += emerald * vCenterGlow * 0.48;

  // Crisp subtle edge vignette toward retaining rim
  float edgeFade = smoothstep(3.30, 3.05, r);
  float rimSheen = exp(-pow((r - 3.18) * 14.0, 2.0)) * 0.32;
  col += mix(copper, steel, 0.5) * rimSheen;

  gl_FragColor = vec4(col, edgeFade * uOpacity * 0.96);
}
`;

/* ------------------------------------------------------------------------
   6. Vertical Crystalline Data Core Shader (reserved / unused fallback)
   ------------------------------------------------------------------------ */
export const PYLON_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;
export const PYLON_FRAG = /* glsl */ `
void main() { discard; }
`;
export const CORE_VERT = PYLON_VERT;
export const CORE_FRAG = PYLON_FRAG;

/* ------------------------------------------------------------------------
   7. Glass Fiber Conduit Comet-Pulse Shader (Act III — Flowing Data Pipes)
   ------------------------------------------------------------------------ */
export const CONDUIT_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const CONDUIT_FRAG = /* glsl */ `
uniform float uTime;
uniform float uOpacity;
uniform float uSpeed;
uniform float uOffset;
uniform vec3 uColor;
varying vec2 vUv;

void main() {
  float head = fract(uTime * uSpeed + uOffset);
  float dist = head - vUv.x;
  if (dist < 0.0) dist += 1.0;

  // Sharp glowing comet head + smooth fading wake tail
  float pulse = exp(-dist * 7.5);
  float baseTrack = 0.14;
  vec3 col = uColor * (baseTrack + pulse * 1.35);
  float alpha = clamp((baseTrack + pulse * 0.88) * uOpacity, 0.0, 0.98);
  gl_FragColor = vec4(col, alpha);
}
`;

/* ------------------------------------------------------------------------
   8. Multi-Strand Neural Attention Filament Shader (Act V — Latent Space)
   ------------------------------------------------------------------------ */
export const FILAMENT_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const FILAMENT_FRAG = /* glsl */ `
uniform float uTime;
uniform float uOpacity;
uniform float uPulse;     // 0..1 sweep triggered on query
uniform float uOffset;
uniform vec3 uColor;
varying vec2 vUv;

void main() {
  // Repeating subtle neural impulse + bright initial wavefront sweep
  float wave = fract(uTime * 0.58 + uOffset);
  float d = wave - vUv.x;
  if (d < 0.0) d += 1.0;
  float stream = exp(-d * 6.0) * 0.95;

  float front = smoothstep(uPulse + 0.04, uPulse - 0.12, vUv.x);
  float spark = exp(-pow((vUv.x - uPulse) * 14.0, 2.0)) * (1.0 - smoothstep(0.85, 1.0, uPulse));

  float edgeFade = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.92, vUv.x);
  vec3 col = uColor * (0.28 + stream * 1.15) + vec3(1.0, 0.94, 0.78) * spark * 1.1;
  float alpha = clamp((0.20 + stream * 0.75 + spark * 0.95) * front * edgeFade * uOpacity, 0.0, 0.95);
  gl_FragColor = vec4(col, alpha);
}
`;
