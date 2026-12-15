/* Electric Border shader adapted for the Memento banner.
 * https://github.com/DavidHDev/react-bits

MIT + Commons Clause License Condition v1.0

Copyright (c) 2026 David Haz

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, and distribute the Software **as part of an application, website, or product**, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

## Commons Clause Restriction

You may use this Software, including for any commercial purpose, **so long as you do not sell, sublicense, or redistribute the components themselves-whether alone, in a bundle, or as a ported version.**

The same restriction covers the React Bits tools (Background Studio, Texture Lab, Shape Magic, Center Stage, Sound Lab and any tools added later) and the sounds in the sound library. **You may not sell, sublicense, or redistribute the tools or the sounds themselves, or offer the tools or a substantially similar copy of them as a hosted service-whether alone, in a bundle, or as a ported version.**

What you make with the tools is yours to use. You can use exported code, images, videos, and audio files in any personal or commercial application, website, or product, including paid ones. **You may not sell or redistribute the exports on their own, either individually or as the product itself, such as a sound, texture, background, or template pack.**

## No Warranty

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/

export const vertexShader = `#version 300 es
const vec2 corners[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
void main() {
  gl_Position = vec4(corners[gl_VertexID], 0.0, 1.0);
}`;

export const fragmentShader = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 uSize;
uniform vec2 uRatio;
uniform vec4 uLines[6];  // CSS-pixel origins and unit tangents, clockwise
uniform float uLengths[6];
uniform int uLineCount;
uniform float uPerimeter;
uniform vec4 uCells;
uniform vec2 uSoft;
uniform vec3 uHover;
uniform float uTime;
out vec4 fragColor;

// React Bits preset for this banner. The cut geometry supplies the zero-radius corners.
uniform vec3 uBrand;
const float uThickness = 1.65;
const float uChaos = 0.13;
const float edgeOffset = 0.55;
const float uSpread = 0.49;
const float uStrands = 2.6;
const float uGlow = 0.79;
const float uIntensity = 1.28;

uint scramble(uint x) {
  x ^= x >> 16u;
  x *= 0x7feb352du;
  x ^= x >> 15u;
  x *= 0x846ca68bu;
  x ^= x >> 16u;
  return x;
}

vec2 slant(uint x, uint y, uint seed) {
  uint h = scramble(x * 0x8da6b343u + y * 0xd8163841u + seed * 0xcb1ab31fu);
  return vec2(uvec2(h, h >> 8u) & 255u) / 127.5 - 1.0;
}

vec2 ring(vec2 p, float period, uint seed) {
  vec2 i = floor(p);
  vec2 f = p - i;
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float du = 30.0 * f.x * f.x * (f.x * (f.x - 2.0) + 1.0);
  uint x0 = uint(mod(i.x, period));
  uint x1 = uint(mod(i.x + 1.0, period));
  uint y0 = uint(i.y + 65536.0);
  vec2 ga = slant(x0, y0, seed);
  vec2 gb = slant(x1, y0, seed);
  vec2 gc = slant(x0, y0 + 1u, seed);
  vec2 gd = slant(x1, y0 + 1u, seed);
  float va = dot(ga, f);
  float vb = dot(gb, f - vec2(1.0, 0.0));
  float vc = dot(gc, f - vec2(0.0, 1.0));
  float vd = dot(gd, f - vec2(1.0, 1.0));
  float k = va - vb - vc + vd;
  float value = va + u.x * (vb - va) + u.y * (vc - va) + u.x * u.y * k;
  float gx = ga.x + u.x * (gb.x - ga.x) + u.y * (gc.x - ga.x) + u.x * u.y * (ga.x - gb.x - gc.x + gd.x);
  return vec2(value, gx + du * (vb - va + u.y * k));
}

float wobble(float x, uint seed) {
  return ring(vec2(x, 0.5), 1048576.0, seed).x;
}

// Find the distance to the actual tab outline and the position along its closed path.
vec2 frameAt(vec2 p) {
  float closest = 1e20;
  float along = 0.0;
  float accumulated = 0.0;
  bool inside = true;
  for (int i = 0; i < 6; i++) {
    if (i >= uLineCount) break;
    vec2 delta = p - uLines[i].xy;
    vec2 tangent = uLines[i].zw;
    float segment = clamp(dot(delta, tangent), 0.0, uLengths[i]);
    vec2 gap = delta - tangent * segment;
    float dist2 = dot(gap, gap);
    if (dist2 < closest) { closest = dist2; along = accumulated + segment; }
    inside = inside && tangent.x * delta.y >= tangent.y * delta.x;
    accumulated += uLengths[i];
  }
  return vec2(along, (inside ? -1.0 : 1.0) * sqrt(closest) - edgeOffset);
}

vec2 glowShape(float line, float spread, float w) {
  float x = abs(line);
  float y = abs(spread);
  return vec2(exp(-x * x / (w * w * 0.5)) + exp(-y / (w * 2.2)) * 0.6, exp(-y / (w * 4.5)) * 0.5);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x / uRatio.x, uSize.y - gl_FragCoord.y / uRatio.y);
  vec2 frame = frameAt(p);
  float s = frame.x;
  float d = frame.y;
  float t = uTime;
  float energy = 0.0;
  vec2 mouse = p - uHover.xy;
  float heat = uHover.z * 0.7 * exp(-dot(mouse, mouse) / 8100.0);
  float edge = abs(d);
  if (edge > 72.0) { fragColor = vec4(0.0); return; }
  float inward = d < 0.0 ? exp(d / 14.0) : 1.0;
  float bloom = (exp(-edge / 3.0) * 0.1 + exp(-edge / 16.0) * 0.05 * inward) * uGlow * (1.0 + heat * 0.6);
  energy += bloom;

  float bendAmp = uSpread * 16.0 * (1.0 + heat * 0.35);
  float rippleAmp = uSpread * 6.0 * (1.0 + heat * 0.3);
  float crinkleAmp = uChaos * 4.5 * (1.0 + heat * 0.3);
  float squeeze = min(1.0, 34.0 / max((bendAmp + rippleAmp) * 1.6 + crinkleAmp, 1e-3));
  bendAmp *= squeeze;
  rippleAmp *= squeeze;
  crinkleAmp *= squeeze;
  float reach = (bendAmp * 1.9 + rippleAmp + crinkleAmp * 1.6) * 1.3 + uThickness * 14.0 + 8.0;
  if (edge < reach) {
    float fade = (1.0 - smoothstep(reach * 0.55, reach, edge));
    float count = min(uStrands + heat * 1.2, 6.0);
    float slopeScale = 1.0 / uPerimeter;
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      if (fi >= ceil(count)) break;
      float present = clamp(count - fi, 0.0, 1.0);
      uint seed = uint(i) * 7u + 3u;
      float lead = i == 0 ? 1.0 : 0.0;
      float range = mix(1.35 + fi * 0.18, 0.7, lead);
      float x = s * slopeScale;
      vec2 a = ring(vec2(x * uCells.x, t * 0.7 + fi * 3.1), uCells.x, seed);
      vec2 b = ring(vec2(x * uCells.y, t * 1.9 + fi * 1.7), uCells.y, seed + 1u);
      vec2 c = ring(vec2(x * uCells.z, t * 4.6 + fi * 0.9), uCells.z, seed + 2u);
      vec2 e = ring(vec2(x * uCells.w, t * 6.8), uCells.w, seed + 3u);
      float offset = (a.x * bendAmp + b.x * rippleAmp) * range + (c.x + e.x * 0.35) * crinkleAmp;
      float slope =
        ((a.y * uCells.x * bendAmp + b.y * uCells.y * rippleAmp) * range +
          (c.y * uCells.z + e.y * 0.35 * uCells.w) * crinkleAmp) *
        slopeScale;
      float drift = lead > 0.5 ? 0.0 : wobble(fi * 7.3, seed + 9u) * 2.5 * uSpread;
      offset += drift;
      float across = (d - offset) / sqrt(1.0 + slope * slope);
      float spread = d - a.x * bendAmp * range - drift;
      float swell = 0.5 + 0.5 * ring(vec2(x * uSoft.y, t * 2.0 + fi * 5.1), uSoft.y, seed + 8u).x;
      float w = uThickness * mix(0.55, 1.0, lead) * (0.5 + swell);
      float vis = mix(0.3 + 0.45 * smoothstep(-0.25, 0.2, ring(vec2(x * uSoft.x, t * 0.5 + fi * 3.7), uSoft.x, seed + 5u).x), 1.0, lead);
      float weight = max(vis, heat * 0.6) *  fade * present * (0.7 + 0.6 * swell);
      vec2 g = glowShape(across, spread, w) * weight;
      g.y *= inward;
      float haze = uGlow * (1.0 + heat * 0.5);
      energy += g.x + g.y * haze;
    }
  }

  vec2 inset = min(p, uSize - p);
  float fadeAtCanvasEdge = smoothstep(0.0, 12.0, min(inset.x, inset.y));
  // Two overlapping heat waves travel continuously around the cut corners.
  float phase = 6.283185 * s / uPerimeter;
  float wave = 0.5 + 0.5 * cos(3.0 * phase - t * 0.67 + 0.9 * sin(2.0 * phase + t * 0.23));
  float drift = 0.5 + 0.5 * cos(2.0 * phase + t * 0.34 - 0.7 * sin(phase - t * 0.19));
  float hot = smoothstep(0.38, 0.85, 0.66 * wave + 0.34 * drift + heat * 0.22);
  float seam = smoothstep(0.10, 1.5, energy);
  float core = smoothstep(1.35, 2.9, energy);
  vec3 metal = mix(vec3(0.588,0.255,0.004), vec3(1.0,0.816,0.69), seam);
  vec3 amber = mix(uBrand, vec3(1.0,0.627,0.373), 0.42);
  vec3 ember = mix(vec3(0.765,0.345,0.0), amber, seam);
  ember = mix(ember, vec3(1.0,0.902,0.831), core);
  vec3 filament = mix(metal, ember, hot);
  float gain = uIntensity * mix(0.86, 1.64, hot) * (1.0 + heat * 0.2) * fadeAtCanvasEdge;
  float alpha = (1.0 - exp(-energy * gain)) * mix(0.83, 1.0, hot);
  fragColor = vec4(filament * alpha, alpha);
}`;
