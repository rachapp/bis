// GLSL shaders (WebGL / OpenGL ES) used by the scene.
import * as THREE from 'three';

/** Lab floor: minor 0.25 m and major 1 m grid lines, fades with distance. */
export function floorMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uBase: { value: new THREE.Color('#0d1420') },
      uMinor: { value: new THREE.Color('#1a2638') },
      uMajor: { value: new THREE.Color('#27405e') },
      uBounds: { value: new THREE.Vector4(-8, -5, 6, 4) }, // minX, minZ, maxX, maxZ
    },
    vertexShader: /* glsl */ `
      varying vec3 vW;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uBase, uMinor, uMajor;
      uniform vec4 uBounds;
      varying vec3 vW;
      float gridLine(vec2 p, float spacing, float width) {
        vec2 g = abs(fract(p / spacing - 0.5) - 0.5) * spacing;
        vec2 fw = fwidth(p) * width;
        vec2 l = 1.0 - smoothstep(vec2(0.0), fw, g);
        return max(l.x, l.y);
      }
      void main() {
        vec2 p = vW.xz;
        bool inside = p.x > uBounds.x && p.x < uBounds.z && p.y > uBounds.y && p.y < uBounds.w;
        vec3 col = inside ? uBase : uBase * 0.55;
        col = mix(col, uMinor, gridLine(p, 0.25, 1.0) * (inside ? 0.8 : 0.25));
        col = mix(col, uMajor, gridLine(p, 1.0, 1.4) * (inside ? 1.0 : 0.3));
        // glowing boundary
        vec2 dEdge = min(abs(p - uBounds.xy), abs(p - uBounds.zw));
        float edge = min(dEdge.x, dEdge.y);
        float onEdgeRange = (p.x > uBounds.x - 0.05 && p.x < uBounds.z + 0.05 && p.y > uBounds.y - 0.05 && p.y < uBounds.w + 0.05) ? 1.0 : 0.0;
        col += vec3(0.25, 0.55, 1.0) * (1.0 - smoothstep(0.0, 0.06, edge)) * onEdgeRange * 0.8;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
}

/** Field region inside a dipole gap: animated streaks showing B direction and strength. */
export function fieldMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uB: { value: 0 },      // tesla, signed
      uBmax: { value: 2 },
      uSize: { value: new THREE.Vector3(1, 1, 1) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vP;
      void main() {
        vP = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uB, uBmax;
      uniform vec3 uSize;
      varying vec3 vP;
      void main() {
        float s = clamp(abs(uB) / uBmax, 0.0, 1.0);
        if (s < 0.002) discard;
        vec3 up = vec3(0.30, 0.85, 1.0), down = vec3(1.0, 0.35, 0.80);
        vec3 col = uB > 0.0 ? up : down;
        // vertical field lines on a grid in the horizontal plane
        vec2 cell = fract(vP.xz * 3.0) - 0.5;
        float line = 1.0 - smoothstep(0.03, 0.09, length(cell));
        // dashes travel along +y (B up) or -y (B down)
        float dir = uB > 0.0 ? 1.0 : -1.0;
        float dash = smoothstep(0.35, 0.5, fract(vP.y * 6.0 - dir * uTime * (0.6 + 2.0 * s)));
        float a = line * dash * (0.25 + 0.75 * s) + 0.06 * s;
        gl_FragColor = vec4(col * a, a);
      }`,
  });
}

/** Soft round glow points with per-point alpha (trail, photons). */
export function glowPointsMaterial(color, size) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uSize: { value: size },
      uZoom: { value: 1 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    },
    vertexShader: /* glsl */ `
      attribute float aAlpha;
      uniform float uSize, uZoom, uPixelRatio;
      varying float vA;
      void main() {
        vA = aAlpha;
        gl_PointSize = uSize * uZoom * uPixelRatio;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      varying float vA;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        if (d > 0.5 || vA <= 0.0) discard;
        float core = 1.0 - smoothstep(0.0, 0.5, d);
        float a = core * core * vA;
        gl_FragColor = vec4(uColor * a + vec3(1.0) * pow(core, 6.0) * vA * 0.6, a);
      }`,
  });
}

/** Radial glow texture for sprites. */
export function glowTexture(inner = '#ffffff', outer = 'rgba(80,180,255,0)') {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, inner);
  grd.addColorStop(0.25, 'rgba(120,200,255,0.8)');
  grd.addColorStop(1, outer);
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
