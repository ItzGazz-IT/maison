import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../hooks/useSmoothScroll.js';

/*
  Gold dust hanging in the dark behind the whole page, in real 3D.
  Scrolling flies the camera forward through it; the pointer shifts the
  point of view, so nearer motes slide past faster than far ones.
  Desktop only, ~900 points, one draw call.
*/
const vert = `
attribute float aSize; attribute float aSeed;
uniform float uTime, uPx;
varying float vA;
void main() {
  vec3 p = position;
  p.x += sin(uTime * .21 + aSeed * 6.28) * .25;
  p.y += cos(uTime * .17 + aSeed * 4.0) * .22;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float z = -mv.z;
  gl_PointSize = aSize * uPx * 120.0 / z;
  vA = smoothstep(26.0, 6.0, z) * smoothstep(.2, 1.6, z) * (.55 + .45 * sin(uTime * (.6 + aSeed) + aSeed * 30.0));
  gl_Position = projectionMatrix * mv;
}`;
const frag = `
precision mediump float;
varying float vA;
void main() {
  vec2 c = gl_PointCoord - .5; float d = length(c);
  float a = smoothstep(.5, .0, d); a *= a;
  gl_FragColor = vec4(vec3(.95, .80, .52) * a * vA, a * vA);
}`;

export default function AmbientField() {
  const ref = useRef(null);
  useEffect(() => {
    if (!document.documentElement.classList.contains('has-gl') || prefersReducedMotion()) return;
    let off = false, cleanup = () => {};
    (async () => {
      const T = await import('../gl/three-lite.js');
      const canvas = ref.current; if (off || !canvas) return;
      const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' });
      const dpr = Math.min(window.devicePixelRatio, 1.5); renderer.setPixelRatio(dpr);
      const scene = new T.Scene();
      const camera = new T.PerspectiveCamera(55, 1, .1, 100);
      const N = 900, pos = new Float32Array(N * 3), size = new Float32Array(N), seed = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        pos[i * 3] = (Math.random() - .5) * 26; pos[i * 3 + 1] = (Math.random() - .5) * 16; pos[i * 3 + 2] = -Math.random() * 60;
        size[i] = .4 + Math.random() ** 3 * 2.4; seed[i] = Math.random();
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.BufferAttribute(pos, 3));
      geo.setAttribute('aSize', new T.BufferAttribute(size, 1));
      geo.setAttribute('aSeed', new T.BufferAttribute(seed, 1));
      const u = { uTime: { value: 0 }, uPx: { value: dpr } };
      const mat = new T.ShaderMaterial({ uniforms: u, vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
      scene.add(new T.Points(geo, mat));
      const resize = () => { const w = window.innerWidth, h = window.innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
      resize(); window.addEventListener('resize', resize);
      const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
      const move = (e) => { ptr.tx = e.clientX / window.innerWidth - .5; ptr.ty = e.clientY / window.innerHeight - .5; };
      window.addEventListener('pointermove', move, { passive: true });
      const clock = new T.Clock(); let raf = 0, z = 0;
      const tick = () => {
        raf = requestAnimationFrame(tick);
        if (document.hidden) return;
        const dt = Math.min(clock.getDelta(), 1 / 30);
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const target = -(window.scrollY / Math.max(1, max)) * 40;          // the whole page is a 40-unit flight
        z += (target - z) * (1 - Math.exp(-dt * 3));
        ptr.x += (ptr.tx - ptr.x) * (1 - Math.exp(-dt * 2)); ptr.y += (ptr.ty - ptr.y) * (1 - Math.exp(-dt * 2));
        camera.position.set(ptr.x * 2.2, -ptr.y * 1.4, z + 4);
        camera.lookAt(ptr.x * .6, -ptr.y * .4, z - 10);
        u.uTime.value = clock.elapsedTime;
        renderer.render(scene, camera);
      };
      tick();
      cleanup = () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); window.removeEventListener('pointermove', move); renderer.dispose(); geo.dispose(); mat.dispose(); };
    })();
    return () => { off = true; cleanup(); };
  }, []);
  return <canvas ref={ref} className="ambient" aria-hidden="true" />;
}
