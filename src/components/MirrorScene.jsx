import { useEffect, useRef } from 'react';
import { IMAGES, MIRROR } from '../data/site.js';
import { prefersReducedMotion } from '../hooks/useSmoothScroll.js';

/*
  The rear-view mirror photograph, split into two layers (a clean plate and the
  bottle cut-out) and composited in a Three.js shader. The bottle hangs from the
  mirror stem and swings like a real pendulum: sideways pointer speed is cornering,
  scroll speed is braking, and there is always a faint engine idle.
*/
const frag = `
precision highp float;
uniform sampler2D uPlate, uBottle;
uniform vec2 uRes, uImg, uFocus, uPivot, uPar;
uniform vec4 uRect, uGlass;
uniform float uAngle, uZoom, uTime, uSweep, uSweepI, uGlint;
varying vec2 vUv;
vec3 plate(vec2 px) { px = clamp(px, vec2(1.0), uImg - 1.0); return texture2D(uPlate, vec2(px.x / uImg.x, 1.0 - px.y / uImg.y)).rgb; }
void main() {
  float s = max(uRes.x / uImg.x, uRes.y / uImg.y);
  vec2 frag = vec2(vUv.x, 1.0 - vUv.y) * uRes;
  frag = (frag - uRes * uFocus) / uZoom + uRes * uFocus;
  vec2 px = (frag - (uRes - uImg * s) * uFocus) / s;

  vec3 col = plate(px + uPar * vec2(7.0, 4.0));                  // background (far)

  vec2 q = px - uPar * vec2(2.0, 1.0);                           // bottle (near)
  vec2 d = q - uPivot; float c = cos(-uAngle), sn = sin(-uAngle);
  q = uPivot + vec2(c * d.x - sn * d.y, sn * d.x + c * d.y);
  vec2 b = (q - uRect.xy) / uRect.zw;
  if (b.x > 0.0 && b.x < 1.0 && b.y > 0.0 && b.y < 1.0) {
    vec4 bc = texture2D(uBottle, vec2(b.x, 1.0 - b.y));
    float g = smoothstep(uGlass.x, uGlass.x + .03, b.x) * smoothstep(uGlass.z, uGlass.z - .03, b.x)
            * smoothstep(uGlass.y, uGlass.y + .02, b.y) * smoothstep(uGlass.w, uGlass.w - .02, b.y);
    float lum = dot(bc.rgb, vec3(.299, .587, .114));
    float diag = b.x + (b.y - uGlass.y) * 1.6;
    float light = exp(-pow((diag - uSweep) * 8.0, 2.0)) * uSweepI + exp(-pow((diag - uGlint) * 6.0, 2.0)) * .18;
    bc.rgb += g * light * vec3(1.0, .84, .62) * (.05 + lum * 1.3);
    col = mix(col, bc.rgb, bc.a);
  }
  float n = fract(sin(dot(gl_FragCoord.xy + fract(uTime) * 91.0, vec2(12.9898, 78.233))) * 43758.5453);
  col += (n - .5) * .02;
  gl_FragColor = vec4(col, 1.0);
}`;

export default function MirrorScene({ active, onReady, onFail }) {
  const canvasRef = useRef(null);
  const activeRef = useRef(active);
  const wake = useRef(() => {});
  activeRef.current = active;

  useEffect(() => { if (active) wake.current(); }, [active]);

  useEffect(() => {
    let disposed = false, cleanup = () => {};
    (async () => {
      try {
        const THREE = await import('../gl/three-lite.js');
        const canvas = canvasRef.current;
        if (disposed || !canvas) return;
        const reduce = prefersReducedMotion();
        const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));

        const loader = new THREE.TextureLoader();
        const load = (src) => new Promise((res, rej) => loader.load(src, (t) => { t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; res(t); }, undefined, rej));
        const [plateTex, bottleTex] = await Promise.all([load(IMAGES.mirrorPlate), load(IMAGES.mirrorBottle)]);
        if (disposed) return;

        const u = {
          uPlate: { value: plateTex }, uBottle: { value: bottleTex },
          uRes: { value: new THREE.Vector2() }, uImg: { value: new THREE.Vector2(...MIRROR.size) },
          uFocus: { value: new THREE.Vector2(...MIRROR.focus) }, uRect: { value: new THREE.Vector4(...MIRROR.rect) },
          uGlass: { value: new THREE.Vector4(...MIRROR.glass) }, uPivot: { value: new THREE.Vector2(...MIRROR.pivot) },
          uAngle: { value: 0 }, uZoom: { value: 1 }, uTime: { value: 0 }, uSweep: { value: -1 }, uSweepI: { value: 0 },
          uGlint: { value: .5 }, uPar: { value: new THREE.Vector2() },
        };
        const scene = new THREE.Scene();
        scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
          uniforms: u, depthTest: false, depthWrite: false, fragmentShader: frag,
          vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
        })));
        const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

        const resize = () => { renderer.setSize(canvas.clientWidth, canvas.clientHeight, false); renderer.getDrawingBufferSize(u.uRes.value); dirty = true; };
        let dirty = true;
        const ro = new ResizeObserver(resize); ro.observe(canvas);

        const pend = { a: 0, v: 0 };
        const ptr = { x: 0, y: 0, tx: 0, ty: 0, lx: null, lt: 0 };
        const onMove = (e) => {
          ptr.tx = e.clientX / window.innerWidth * 2 - 1; ptr.ty = e.clientY / window.innerHeight * 2 - 1;
          const now = performance.now();
          if (ptr.lx !== null && !reduce) pend.v += Math.max(-.006, Math.min(.006, -(e.clientX - ptr.lx) / Math.max(8, now - ptr.lt) * .0026));
          ptr.lx = e.clientX; ptr.lt = now; dirty = true;
        };
        let lastY = window.scrollY;
        const onScroll = () => { const dy = window.scrollY - lastY; lastY = window.scrollY; dirty = true; if (!reduce) pend.v += Math.max(-.005, Math.min(.005, dy * .00007)); };
        window.addEventListener('pointermove', onMove, { passive: true });
        window.addEventListener('scroll', onScroll, { passive: true });

        const clock = new THREE.Clock();
        let raf = 0, first = true, running = false;
        const frame = () => {
          const dt = Math.min(clock.getDelta(), 1 / 30), t = clock.elapsedTime;
          const top = canvas.getBoundingClientRect().top;
          const p = Math.min(1, Math.max(0, -top / window.innerHeight));
          if (!activeRef.current || p >= 1) { running = false; return; }   // sleep until needed
          raf = requestAnimationFrame(frame);
          if (reduce && !dirty && !first) return;
          dirty = false;
          if (!reduce) {
            const k = 3.2, c = .42;                                         // ~3.5 s swing, slow decay
            pend.v += (-k * pend.a - c * pend.v) * dt;
            pend.a = Math.max(-.05, Math.min(.05, pend.a + pend.v * dt));
            ptr.x += (ptr.tx - ptr.x) * (1 - Math.exp(-dt * 2.5));
            ptr.y += (ptr.ty - ptr.y) * (1 - Math.exp(-dt * 2.5));
            u.uAngle.value = pend.a + Math.sin(t * 1.7) * .0028 + Math.sin(t * 3.9 + 1.3) * .0009;
            const ph = (performance.now() / 1000 % 10) / 10;
            u.uSweep.value = -0.4 + ph * 2.2; u.uSweepI.value = Math.sin(Math.PI * ph) ** 2 * .5;
          }
          u.uPar.value.set(ptr.x, ptr.y);
          u.uGlint.value = .55 + ptr.x * .5;
          u.uZoom.value = 1 + (reduce ? 0 : p * .12);
          u.uTime.value = t;
          renderer.render(scene, camera);
          if (first) { first = false; onReady?.(); }
        };
        wake.current = () => { if (!running) { running = true; clock.getDelta(); dirty = true; raf = requestAnimationFrame(frame); } };
        const onScrollWake = () => wake.current();
        window.addEventListener('scroll', onScrollWake, { passive: true });
        wake.current();

        cleanup = () => {
          cancelAnimationFrame(raf); ro.disconnect();
          window.removeEventListener('pointermove', onMove); window.removeEventListener('scroll', onScroll); window.removeEventListener('scroll', onScrollWake);
          renderer.dispose(); plateTex.dispose(); bottleTex.dispose();
        };
      } catch (err) {
        console.warn('Live mirror scene unavailable; showing the photograph.', err);
        onFail?.();
      }
    })();
    return () => { disposed = true; cleanup(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return <canvas ref={canvasRef} className="mirror-gl" aria-hidden="true" />;
}
