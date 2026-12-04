import { useEffect, useRef } from 'react';
import { MIRROR } from '../data/site.js';
import { prefersReducedMotion } from '../hooks/useSmoothScroll.js';

/*
  The rear-view mirror shot, composited live in a Three.js shader:
    - the plate is an 8-second driving loop (cabin + the world going past), one per scent;
    - the bottle is a separate 2x cut-out that hangs from the mirror stem and swings
      like a real pendulum: sideways pointer speed is cornering, scroll speed is braking,
      and there is always a faint engine idle.
  Two worlds are held at once so the scene can dissolve while the bottle keeps swinging.
*/
const frag = `
precision highp float;
uniform sampler2D uPlateA, uBottleA, uPlateB, uBottleB;
uniform vec2 uRes, uImg, uFocus, uPivot, uPar;
uniform vec4 uRect, uGlass;
uniform float uAngle, uZoom, uTime, uSweep, uSweepI, uGlint, uMix, uLiq, uWave;
const float LVL = .7534;                                         // the photographed meniscus, in bottle space
varying vec2 vUv;
vec2 puv(vec2 px) { px = clamp(px, vec2(1.0), uImg - 1.0); return vec2(px.x / uImg.x, 1.0 - px.y / uImg.y); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
void main() {
  float s = max(uRes.x / uImg.x, uRes.y / uImg.y);
  vec2 frag = vec2(vUv.x, 1.0 - vUv.y) * uRes;
  frag = (frag - uRes * uFocus) / uZoom + uRes * uFocus;
  vec2 px = (frag - (uRes - uImg * s) * uFocus) / s;

  // the dissolve: a soft, smoky wipe spreading out from the light
  float T = 1.05 - uMix * 1.35;
  float field = 1.0 - length((px / uImg - vec2(.38, .36)) * vec2(1.0, .8)) * .9 + (vnoise(px / 60.0) - .5) * .18;
  float w = uMix >= 1.0 ? 1.0 : (uMix <= 0.0 ? 0.0 : smoothstep(T, T + .3, field));

  vec2 far = puv(px + uPar * vec2(7.0, 4.0));                    // background (far)
  vec3 col = mix(texture2D(uPlateA, far).rgb, texture2D(uPlateB, far).rgb, w);

  vec2 q = px - uPar * vec2(2.0, 1.0);                           // bottle (near)
  vec2 d = q - uPivot; float c = cos(-uAngle), sn = sin(-uAngle);
  q = uPivot + vec2(c * d.x - sn * d.y, sn * d.x + c * d.y);
  vec2 b = (q - uRect.xy) / uRect.zw;
  if (b.x > 0.0 && b.x < 1.0 && b.y > 0.0 && b.y < 1.0) {
    // the scent inside stays level while the glass swings, overshoots, and settles: move the real meniscus
    float inx = smoothstep(.205, .235, b.x) * smoothstep(.795, .765, b.x);
    float xs = b.x - .5;
    float ys = LVL + tan(uLiq) * xs * (195.0 / 580.0) + uWave * (sin(xs * 38.0 + uTime * 7.0) + .5 * sin(-xs * 23.0 + uTime * 4.3));
    float wv = b.y < LVL ? smoothstep(LVL - .035, LVL, b.y) : 1.0 - smoothstep(LVL, LVL + .06, b.y);
    vec2 bt = vec2(b.x, 1.0 - (b.y - (ys - LVL) * inx * wv));
    vec4 bc = mix(texture2D(uBottleA, bt), texture2D(uBottleB, bt), w);
    float g = smoothstep(uGlass.x, uGlass.x + .03, b.x) * smoothstep(uGlass.z, uGlass.z - .03, b.x)
            * smoothstep(uGlass.y, uGlass.y + .02, b.y) * smoothstep(uGlass.w, uGlass.w - .02, b.y);
    float lum = dot(bc.rgb, vec3(.299, .587, .114));
    float diag = b.x + (b.y - uGlass.y) * 1.6;
    float light = exp(-pow((diag - uSweep) * 8.0, 2.0)) * uSweepI + exp(-pow((diag - uGlint) * 6.0, 2.0)) * .18;
    bc.rgb += g * light * vec3(1.0, .84, .62) * (.05 + lum * 1.3);
    bc.rgb += inx * exp(-pow((b.y - ys) / .0035, 2.0)) * (.06 + abs(uLiq) * 1.5) * vec3(1.0, .9, .72);   // light running along the surface
    col = mix(col, bc.rgb, bc.a);
  }
  col += (hash(gl_FragCoord.xy + fract(uTime) * 91.0) - .5) * .018;
  gl_FragColor = vec4(col, 1.0);
}`;

export default function MirrorScene({ scenes, index, active, onReady, onFail }) {
  const canvasRef = useRef(null);
  const live = useRef({ active, index, wake: () => {}, show: () => {}, setActive: () => {} });
  live.current.active = active;

  useEffect(() => { live.current.setActive(active); }, [active]);
  useEffect(() => { live.current.index = index; live.current.show(index); }, [index]);

  useEffect(() => {
    let disposed = false, cleanup = () => {};
    (async () => {
      try {
        const THREE = await import('../gl/three-lite.js');
        const canvas = canvasRef.current;
        if (disposed || !canvas) return;
        const reduce = prefersReducedMotion();
        const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        const loader = new THREE.TextureLoader();
        const tune = (t) => { t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; return t; };
        const loadImg = (src) => new Promise((res, rej) => loader.load(src, (t) => res(tune(t)), undefined, rej));
        const loadVideo = (src, poster) => new Promise((res) => {
          const v = document.createElement('video');
          Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'auto', src });
          v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
          let done = false;
          const ok = () => { if (done) return; done = true; res({ tex: tune(new THREE.VideoTexture(v)), video: v }); };
          v.addEventListener('loadeddata', ok, { once: true });
          v.addEventListener('error', () => { if (done) return; done = true; loadImg(poster).then((tex) => res({ tex, video: null })); }, { once: true });
          v.load();
        });

        const cache = new Map();                                   // scene index -> Promise<{plate, video, bottle}>
        const get = (i) => {
          if (!cache.has(i)) {
            const sc = scenes[i];
            cache.set(i, Promise.all([reduce ? loadImg(sc.poster).then((tex) => ({ tex, video: null })) : loadVideo(sc.video, sc.poster), loadImg(sc.bottle)])
              .then(([p, b]) => ({ plate: p.tex, video: p.video, bottle: b, frame: sc.frame || [1, ...MIRROR.focus] })));
          }
          return cache.get(i);
        };
        const first = live.current.index;
        const s0 = await get(first);
        if (disposed) return;
        let cur = s0;
        const play = (sc) => sc.video?.play().catch(() => {});
        const pause = (sc) => sc.video?.pause();
        if (live.current.active) play(cur);

        const u = {
          uPlateA: { value: s0.plate }, uBottleA: { value: s0.bottle }, uPlateB: { value: s0.plate }, uBottleB: { value: s0.bottle }, uMix: { value: 0 },
          uRes: { value: new THREE.Vector2() }, uImg: { value: new THREE.Vector2(...MIRROR.size) },
          uFocus: { value: new THREE.Vector2(...(s0.frame ? s0.frame.slice(1) : MIRROR.focus)) }, uRect: { value: new THREE.Vector4(...MIRROR.rect) },
          uGlass: { value: new THREE.Vector4(...MIRROR.glass) }, uPivot: { value: new THREE.Vector2(...MIRROR.pivot) },
          uAngle: { value: 0 }, uZoom: { value: 1 }, uTime: { value: 0 }, uSweep: { value: -1 }, uSweepI: { value: 0 },
          uGlint: { value: .5 }, uLiq: { value: 0 }, uWave: { value: .0004 }, uPar: { value: new THREE.Vector2() },
        };
        const scene = new THREE.Scene();
        scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
          uniforms: u, depthTest: false, depthWrite: false, fragmentShader: frag,
          vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
        })));
        const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

        let dirty = true;
        const resize = () => { renderer.setSize(canvas.clientWidth, canvas.clientHeight, false); renderer.getDrawingBufferSize(u.uRes.value); dirty = true; };
        const ro = new ResizeObserver(resize); ro.observe(canvas);

        const pend = { a: 0, v: 0 };
        const liq = { a: 0, v: 0 };                                 // the scent's surface, lagging the glass
        const ptr = { x: 0, y: 0, tx: 0, ty: 0, lx: null, lt: 0 };
        const onMove = (e) => {
          ptr.tx = e.clientX / window.innerWidth * 2 - 1; ptr.ty = e.clientY / window.innerHeight * 2 - 1;
          const now = performance.now();
          if (ptr.lx !== null && !reduce) pend.v += Math.max(-.006, Math.min(.006, -(e.clientX - ptr.lx) / Math.max(8, now - ptr.lt) * .0026));
          ptr.lx = e.clientX; ptr.lt = now; dirty = true;
        };
        let lastY = window.scrollY;
        const onScroll = () => {
          const dy = window.scrollY - lastY; lastY = window.scrollY; dirty = true;
          if (!reduce) pend.v += Math.max(-.005, Math.min(.005, dy * .00007));
          wake();
        };
        window.addEventListener('pointermove', onMove, { passive: true });
        window.addEventListener('scroll', onScroll, { passive: true });

        // Changing world: load it, start its loop, dissolve into it, then rest the old one.
        let fade = null, shown = first, want = first, prev = null;
        const cam = { from: s0.frame || [1, ...MIRROR.focus], to: s0.frame || [1, ...MIRROR.focus], now: (s0.frame || [1, ...MIRROR.focus]).slice() };
        const show = async (i) => {
          want = i; get((i + 1) % scenes.length);                  // warm the next one
          const next = await get(i);
          if (disposed || want !== i || i === shown) return;
          if (fade) { u.uPlateA.value = u.uPlateB.value; u.uBottleA.value = u.uBottleB.value; if (prev && prev !== cur) pause(prev); }
          prev = cur; cur = next;
          if (next.video) { next.video.currentTime = 0; play(next); }
          u.uPlateB.value = next.plate; u.uBottleB.value = next.bottle; u.uMix.value = 0;
          fade = { t0: performance.now(), dur: reduce ? 400 : 2200 }; shown = i;
          cam.from = cam.now.slice(); cam.to = next.frame;
          if (!reduce) pend.v += .02 * (Math.random() < .5 ? -1 : 1);
          dirty = true; wake();
        };

        const clock = new THREE.Clock();
        let raf = 0, firstFrame = true, running = false;
        const frame = () => {
          const dt = Math.min(clock.getDelta(), 1 / 30), t = clock.elapsedTime;
          const top = (canvas.closest('.hero') || canvas).getBoundingClientRect().top;
          const p = Math.min(1, Math.max(0, -top / window.innerHeight));
          if (!live.current.active || p >= 1) { running = false; pause(cur); return; }    // sleep until needed
          raf = requestAnimationFrame(frame);
          if (fade) {
            const k = Math.min(1, (performance.now() - fade.t0) / fade.dur);
            const e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
            u.uMix.value = Math.min(1, e * 1.25);
            for (let j = 0; j < 3; j++) cam.now[j] = cam.from[j] + (cam.to[j] - cam.from[j]) * e;      // the camera glides to the new car's framing
            if (k >= 1) {
              u.uPlateA.value = u.uPlateB.value; u.uBottleA.value = u.uBottleB.value; u.uMix.value = 0; fade = null;
              if (prev && prev !== cur) pause(prev);
            }
            dirty = true;
          }
          if (reduce && !dirty && !firstFrame) return;
          dirty = false;
          if (!reduce) {
            const k = 3.2, c = .42;                                             // ~3.5 s swing, slow decay
            pend.v += (-k * pend.a - c * pend.v) * dt;
            pend.a = Math.max(-.05, Math.min(.05, pend.a + pend.v * dt));
            ptr.x += (ptr.tx - ptr.x) * (1 - Math.exp(-dt * 2.5));
            ptr.y += (ptr.ty - ptr.y) * (1 - Math.exp(-dt * 2.5));
            u.uAngle.value = pend.a + Math.sin(t * 1.7) * .0028 + Math.sin(t * 3.9 + 1.3) * .0009;
            liq.v += (38 * (-u.uAngle.value * 1.5 - liq.a) - 2.6 * liq.v) * dt;     // a sloshing spring: ~1 Hz, overshoots, settles
            liq.a = Math.max(-.12, Math.min(.12, liq.a + liq.v * dt));
            u.uLiq.value = liq.a;
            u.uWave.value = .0004 + Math.min(.0022, Math.abs(liq.v) * .006);       // ripples when it moves, a faint engine shiver at rest
            const ph = (performance.now() / 1000 % 10) / 10;
            u.uSweep.value = -0.4 + ph * 2.2; u.uSweepI.value = Math.sin(Math.PI * ph) ** 2 * .5;
          }
          u.uPar.value.set(ptr.x, ptr.y);
          u.uGlint.value = .55 + ptr.x * .5;
          u.uZoom.value = cam.now[0] * (1 + (reduce ? 0 : p * .12));
          u.uFocus.value.set(cam.now[1], cam.now[2]);
          u.uTime.value = t;
          renderer.render(scene, camera);
          if (firstFrame) { firstFrame = false; onReady?.(); }
        };
        const wake = () => {
          if (running || !live.current.active) return;
          running = true; clock.getDelta(); dirty = true; play(cur); raf = requestAnimationFrame(frame);
        };
        live.current.wake = wake; live.current.show = show;
        live.current.setActive = (a) => { if (a) wake(); };
        wake();
        if (live.current.index !== first) show(live.current.index);
        get((first + 1) % scenes.length);

        cleanup = () => {
          cancelAnimationFrame(raf); ro.disconnect();
          window.removeEventListener('pointermove', onMove); window.removeEventListener('scroll', onScroll);
          renderer.dispose();
          cache.forEach((pr) => pr.then((sc) => { sc.plate.dispose(); sc.bottle.dispose(); if (sc.video) { sc.video.pause(); sc.video.removeAttribute('src'); sc.video.load(); } }));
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
