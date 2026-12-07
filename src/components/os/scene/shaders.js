// GLSL snippets shared by the scene objects.

// Ashima Arts 3D simplex noise (MIT).
export const NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
`;

// Matches THREE.FogExp2 so shader materials fade like the built-in ones.
export const FOG = /* glsl */ `
uniform float uFog;
float fogFade(float depth){ float f = uFog * depth; return exp(-f * f); }
`;

export const CORE_VERT = /* glsl */ `
${NOISE}
uniform float uTime;
uniform float uAmp;
varying float vD;
varying vec3 vN;
void main(){
  float d = snoise(position * 0.85 + uTime * 0.35) * 0.55
          + snoise(position * 2.4 - uTime * 0.22) * 0.18;
  vD = d;
  vec3 p = position + normal * d * uAmp;
  vN = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`;

export const CORE_FRAG = /* glsl */ `
uniform vec3 uA;
uniform vec3 uB;
varying float vD;
varying vec3 vN;
void main(){
  float rim = 1.0 - abs(vN.z);
  vec3 col = mix(uA, uB, smoothstep(-0.25, 0.35, vD));
  float a = 0.08 + rim * 0.38 + max(vD, 0.0) * 0.5;
  gl_FragColor = vec4(col, a);
  #include <colorspace_fragment>
}
`;

export const TERRAIN_VERT = /* glsl */ `
${NOISE}
uniform float uTime;
varying float vH;
varying float vDepth;
varying float vX;
void main(){
  vec3 p = position;
  float valley = smoothstep(1.5, 9.0, abs(p.x));
  float n = snoise(vec3(p.x * 0.11, (p.z - uTime * 2.2) * 0.11, 0.0));
  float n2 = snoise(vec3(p.x * 0.35, (p.z - uTime * 2.2) * 0.35, 4.0)) * 0.25;
  float h = (n + n2) * 1.9 * valley + valley * 0.6;
  p.y += h;
  vH = h;
  vX = p.x;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}
`;

export const TERRAIN_FRAG = /* glsl */ `
${FOG}
uniform vec3 uA;
uniform vec3 uB;
uniform float uOpacity;
varying float vH;
varying float vDepth;
varying float vX;
void main(){
  vec3 col = mix(uB, uA, smoothstep(-0.2, 2.2, vH));
  float a = 0.42 * uOpacity * fogFade(vDepth) * smoothstep(0.0, 1.0, vDepth / 4.0);
  gl_FragColor = vec4(col, a);
  #include <colorspace_fragment>
}
`;

export const TUNNEL_VERT = /* glsl */ `
uniform float uTime;
uniform float uSpacing;
uniform float uLength;
uniform float uFront;
attribute float aRing;
varying float vDepth;
varying float vRing;
void main(){
  float z = mod(aRing * uSpacing + uTime * 3.0, uLength) - uLength + uFront;
  float ang = aRing * 0.18 + uTime * 0.15;
  float c = cos(ang), s = sin(ang);
  vec2 xy = vec2(position.x * c - position.y * s, position.x * s + position.y * c);
  // slight breathing so the tunnel feels alive
  xy *= 1.0 + 0.06 * sin(uTime * 1.3 + aRing * 0.6);
  vec4 mv = modelViewMatrix * vec4(xy, z, 1.0);
  vDepth = -mv.z;
  vRing = aRing;
  gl_Position = projectionMatrix * mv;
}
`;

export const TUNNEL_FRAG = /* glsl */ `
${FOG}
uniform vec3 uA;
uniform vec3 uB;
uniform vec3 uC;
uniform float uOpacity;
varying float vDepth;
varying float vRing;
void main(){
  float k = fract(vRing / 12.0);
  vec3 col = k < 0.5 ? mix(uA, uB, k * 2.0) : mix(uB, uC, (k - 0.5) * 2.0);
  float a = 0.5 * uOpacity * fogFade(vDepth * 0.7) * smoothstep(0.5, 3.0, vDepth);
  gl_FragColor = vec4(col, a);
  #include <colorspace_fragment>
}
`;

// Final screen pass: chromatic aberration (scales with scroll speed),
// scanlines, vignette, film grain and an optional hue spin (hyperdrive).
export const CRT_SHADER = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uAberration: { value: 0.0015 },
    uHue: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uAberration;
    uniform float uHue;
    varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    vec3 hueShift(vec3 c, float a){
      const vec3 k = vec3(0.57735);
      float ca = cos(a);
      return c * ca + cross(k, c) * sin(a) + k * dot(k, c) * (1.0 - ca);
    }
    void main(){
      vec2 c = vUv - 0.5;
      vec2 off = c * uAberration * (0.6 + dot(c, c) * 4.0);
      vec3 col;
      col.r = texture2D(tDiffuse, vUv + off).r;
      col.g = texture2D(tDiffuse, vUv).g;
      col.b = texture2D(tDiffuse, vUv - off).b;
      col = hueShift(col, uHue);
      col *= 0.95 + 0.05 * sin(gl_FragCoord.y * 1.4);
      col *= 1.0 - smoothstep(0.25, 0.95, length(c));
      col += (hash(vUv * 1000.0 + fract(uTime)) - 0.5) * 0.025;
      gl_FragColor = vec4(col, 1.0);
    }
  `,
};
