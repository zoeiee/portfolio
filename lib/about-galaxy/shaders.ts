export const FULLSCREEN_VERTEX = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

export const VOLUME_FRAGMENT = `#version 300 es
precision highp float;
precision highp sampler3D;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uMaterial;
uniform sampler3D uNoise;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform vec2 uOrigin;
uniform float uTime;
uniform float uEntry;
uniform float uFlight;
uniform float uDensity;
uniform float uLuminosity;
uniform float uEvolution;
uniform vec3 uGasTint;
uniform vec3 uLightTint;
uniform int uSteps;
float noise3(vec3 p) { return textureLod(uNoise, p * 0.03125, 0.0).r; }
float fbm(vec3 p) {
  return noise3(p) * 0.53 + noise3(p * 2.07 + 9.3) * 0.27
       + noise3(p * 4.17 + 31.7) * 0.13 + noise3(p * 8.31 + 17.2) * 0.07;
}
void main() {
  float aspect = uResolution.x / uResolution.y;
  vec2 center = uOrigin * (1.0 - smoothstep(0.0, 0.82, uEntry));
  vec2 screen = (vUv * 2.0 - 1.0 - center) * vec2(aspect, 1.0);
  float lens = mix(1.42, 0.86, uFlight);
  vec3 ray = normalize(vec3(screen * lens, 1.45));
  vec3 eye = vec3(uPointer * 0.32, mix(-5.8, -2.35, uFlight));
  eye.xy += vec2(sin(uTime * 0.037), cos(uTime * 0.029)) * 0.035;
  ray.xy += uPointer * 0.032;
  ray = normalize(ray);
  // Project the fine gas material onto the mean cloud surface. Integrating
  // scaled copies at every sample would smear every filament into a tunnel.
  vec3 surface = eye + ray * ((2.05 - eye.z) / ray.z);
  vec2 surfaceUv = surface.xy * vec2(0.112, 0.19) + vec2(0.5, 0.51);
  float stepLength = 9.0 / float(uSteps);
  float jitter = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233))) * 43758.5453);
  vec3 radiance = vec3(0.0);
  float transmission = 1.0;
  vec3 wind = vec3(uTime * uEvolution, -uTime * uEvolution * 0.5, uTime * uEvolution * 0.6667);
  vec3 surfaceQ = surface * 1.85 + wind;
  vec2 curl = vec2(fbm(surfaceQ + vec3(17.0, 4.0, uTime * 0.009)), fbm(surfaceQ + vec3(2.0, 29.0, -uTime * 0.007))) - 0.5;
  vec2 detailUv = surfaceUv + curl * 0.007;
  vec3 fineMaterial = pow(texture(uMaterial, clamp(detailUv, 0.001, 0.999)).rgb, vec3(1.12, 1.18, 1.16));
  for (int i = 0; i < 48; i++) {
    if (i >= uSteps || transmission < 0.018) break;
    float distance = 1.0 + (float(i) + jitter) * stepLength;
    vec3 p = eye + ray * distance;
    if (p.z < -0.7 || p.z > 6.2) continue;
    vec3 q = p * 1.85 + wind;
    float broad = fbm(q * 0.47);
    vec2 uv = detailUv + vec2(p.z - 2.05, p.z - 2.05) * vec2(0.0006, -0.0004);
    uv += vec2(sin(p.z * 1.2 + uTime * 0.025), cos(p.z * 0.7 + uTime * 0.019)) * 0.001;
    float boundary = smoothstep(0.0, 0.12, uv.x) * (1.0 - smoothstep(0.88, 1.0, uv.x))
                   * smoothstep(0.0, 0.1, uv.y) * (1.0 - smoothstep(0.9, 1.0, uv.y));
    vec3 material = mix(pow(texture(uMaterial, clamp(uv, 0.001, 0.999)).rgb, vec3(1.12, 1.18, 1.16)), fineMaterial, 0.72);
    float energy = dot(material, vec3(0.66, 0.25, 0.09));
    float fold = 1.7 + (broad - 0.5) * 2.3 + sin(p.x * 0.63 + p.y * 0.8) * 0.48;
    float envelope = exp(-pow((p.z - fold) / 1.18, 2.0));
    float filaments = fbm(q * 3.1 + curl.x * 4.0);
    float gas = pow(max(energy, 0.0), 0.72) * envelope * (0.46 + broad * 1.15 + filaments * 0.3);
    float dust = smoothstep(0.54, 0.76, broad + filaments * 0.13) * envelope * (0.16 + gas * 0.48);
    float extinction = (gas * 1.65 + dust * 2.2) * boundary * uDensity;
    float opacity = 1.0 - exp(-extinction * stepLength);
    float internalLight = 0.8 + 0.32 * sin(p.x * 1.7 - p.z * 0.6 + uTime * 0.12);
    internalLight += 1.2 * exp(-length(p - vec3(1.7, 0.85, 2.0)) * 1.3);
    internalLight += 0.65 * exp(-length(p - vec3(-2.0, -0.7, 1.3)) * 1.05);
    vec3 emitted = material * uGasTint * (0.75 + internalLight * 0.48) * uLuminosity;
    emitted += uLightTint * vec3(0.09, 0.007826, 0.03) * gas;
    emitted *= exp(-dust * 3.4);
    radiance += transmission * opacity * emitted;
    transmission *= 1.0 - opacity;
  }
  float reveal = smoothstep(0.10, 0.95, uEntry);
  radiance = vec3(1.0) - exp(-radiance * 1.35);
  float vignette = 1.0 - smoothstep(0.38, 1.6, length((vUv - 0.5) * vec2(1.1, 1.0))) * 0.35;
  fragColor = vec4(radiance * reveal * vignette, (1.0 - transmission) * reveal);
}`;

export const COMPOSITE_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uVolume;
void main() { fragColor = texture(uVolume, vUv); }
`;

export const STELLAR_VERTEX = `#version 300 es
precision highp float;
layout(location = 0) in vec4 aPosition;
layout(location = 1) in vec4 aAppearance;
out vec2 vQuad;
out vec3 vColor;
out float vAlpha;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform vec2 uOrigin;
uniform float uTime;
uniform float uTravel;
uniform float uSpeed;
uniform float uEntry;
uniform float uDpr;
uniform int uKind;
void main() {
  vec2 corners[6] = vec2[6](vec2(-1,-1),vec2(1,-1),vec2(1,1),vec2(-1,-1),vec2(1,1),vec2(-1,1));
  vec2 corner = corners[gl_VertexID];
  float range = uKind == 0 ? 680.0 : (uKind == 1 ? 200.0 : 95.0);
  float nearZ = uKind == 0 ? 80.0 : 3.0;
  float z = mod(aPosition.z - uTravel + range * 4.0, range) + nearZ;
  vec2 xy = aPosition.xy - uPointer * (uKind == 0 ? 0.6 : 1.8);
  xy += vec2(sin(uTime * 0.04), cos(uTime * 0.031)) * (uKind == 2 ? 0.7 : 0.09);
  vec2 head = xy * 1.32 / z;
  vec2 tail = xy * 1.32 / (z + uSpeed * 0.018);
  head.x *= uResolution.y / uResolution.x;
  tail.x *= uResolution.y / uResolution.x;
  float spread = mix(0.07, 1.0, smoothstep(0.0, 0.8, uEntry));
  vec2 center = uOrigin * (1.0 - smoothstep(0.0, 0.82, uEntry));
  head = head * spread + center;
  tail = tail * spread + center;
  vec2 trail = head - tail;
  float extent = length(trail);
  vec2 direction = extent > 0.00001 ? trail / extent : vec2(0, 1);
  vec2 side = vec2(-direction.y, direction.x);
  float size = aAppearance.x * uDpr * (uKind == 0 ? 0.75 : clamp(45.0 / z, 0.5, 3.0));
  if (uKind == 2) size *= 1.8;
  vec2 pixel = vec2(2.0 / uResolution.x, 2.0 / uResolution.y);
  vec2 position = mix(tail, head, corner.y * 0.5 + 0.5);
  position += (side * corner.x + direction * corner.y) * size * pixel * 2.0;
  gl_Position = vec4(position, 0, 1);
  vQuad = corner;
  float scintillation = 0.82 + 0.18 * sin(uTime * (0.35 + aPosition.w) + aPosition.w * 91.0);
  float edgeFade = smoothstep(nearZ, nearZ + 9.0, z);
  vAlpha = aAppearance.y * scintillation * edgeFade * smoothstep(0.0, 0.18, uEntry);
  if (uKind == 2) vAlpha *= 0.12;
  vColor = mix(vec3(0.68,0.75,0.84),vec3(1.0,0.76,0.71),aAppearance.z);
  if (uKind == 2) vColor = vec3(0.57,0.095,0.15);
}`;

export const STELLAR_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vQuad;
in vec3 vColor;
in float vAlpha;
out vec4 fragColor;
uniform float uHalo;
void main() {
  float r = length(vQuad);
  float core = exp(-r*r*11.0);
  float halo = exp(-r*r*4.5) * uHalo;
  float alpha = (core + halo) * vAlpha;
  if (alpha < 0.003) discard;
  fragColor = vec4(vColor, alpha);
}`;
