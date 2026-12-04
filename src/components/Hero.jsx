import { useEffect, useRef, useState } from 'react';
import { IMAGES, SCENTS, formatPrice } from '../data/site.js';
import { useStore } from '../store.jsx';
import { useInView } from '../hooks/useInView.js';
import { prefersReducedMotion } from '../hooks/useSmoothScroll.js';
import MirrorScene from './MirrorScene.jsx';

// Scene 0 is the original photograph; then one world per scent, same car, same bottle.
const SCENES = [
  { id: 'mirror', name: 'On the mirror', place: 'Country road, golden hour',
    scene: { img: IMAGES.mirror, img900: IMAGES.mirror900, plate: IMAGES.mirrorPlate, bottle: IMAGES.mirrorBottle } },
  ...SCENTS,
];
const GL_SCENES = SCENES.map((s) => s.scene);
const HOLD = 7000;

export default function Hero() {
  const { add, setScentId } = useStore();
  const [idx, setIdx] = useState(0);
  const [auto, setAuto] = useState(() => !prefersReducedMotion());
  const [seen, setSeen] = useState(() => new Set([0, 1]));
  const [gl, setGl] = useState(() => document.documentElement.classList.contains('has-gl'));
  const [glReady, setGlReady] = useState(false);
  const [viewRef, inView] = useInView({ live: true, margin: '0px' });
  const stage = useRef(null);
  const scene = SCENES[idx];

  // Autoplay through the worlds while the hero is on screen; any choice stops it.
  useEffect(() => {
    if (!auto || !inView) return;
    const t = setTimeout(() => setIdx((i) => (i + 1) % SCENES.length), HOLD);
    return () => clearTimeout(t);
  }, [idx, auto, inView]);
  useEffect(() => { setSeen((s) => new Set([...s, idx, (idx + 1) % SCENES.length])); }, [idx]);

  const choose = (i) => { setAuto(false); setIdx(i); if (i > 0) setScentId(SCENES[i].id); };

  // Pointer parallax for the photo fallback, plus scroll depth. One rAF per frame at most.
  useEffect(() => {
    const el = stage.current; if (!el || prefersReducedMotion()) return;
    let raf = 0, px = 0, py = 0;
    const apply = () => {
      raf = 0;
      const p = Math.min(1, Math.max(0, window.scrollY / window.innerHeight));
      el.style.setProperty('--px', px.toFixed(3)); el.style.setProperty('--py', py.toFixed(3)); el.style.setProperty('--sp', p.toFixed(3));
    };
    const q = () => { if (!raf) raf = requestAnimationFrame(apply); };
    const move = (e) => { px = e.clientX / window.innerWidth * 2 - 1; py = e.clientY / window.innerHeight * 2 - 1; q(); };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('scroll', q, { passive: true });
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('scroll', q); cancelAnimationFrame(raf); };
  }, []);

  const addScent = (s) => add({ key: `scent:${s.id}`, name: s.name, detail: '8 ml diffuser', price: s.price, img: s.img, variantId: s.variantId });

  return (
    <section className={`hero ${glReady ? 'gl-on' : ''}`} ref={viewRef} aria-label="Maison d’Or">
      <div className="hero-stage" ref={stage}>
        {SCENES.map((s, i) => (
          <div key={s.id} className={`scene ${idx === i ? 'on' : ''}`} aria-hidden={idx !== i}>
            {seen.has(i) && (
              <img className="mirror-img" src={s.scene.img} srcSet={`${s.scene.img900} 900w, ${s.scene.img} 1448w`} sizes="100vw"
                   alt={i === 0 ? 'A Maison d’Or diffuser hanging from a car’s rear-view mirror at golden hour'
                                : `The ${s.name} diffuser hanging from the rear-view mirror: ${s.place.toLowerCase()}`}
                   fetchpriority={i === 0 ? 'high' : undefined} />
            )}
          </div>
        ))}
        {gl && <MirrorScene scenes={GL_SCENES} index={idx} active={inView} onReady={() => setGlReady(true)} onFail={() => setGl(false)} />}
        <div className="hero-shade" />
      </div>

      <div className="hero-copy">
        <h1>A scent<br />for the drive.</h1>
        <div className="hero-ctas">
          <a className="btn" href="#collection">Shop the collection</a>
          <a className="text-link light" href="#sets">Build a set</a>
        </div>
      </div>

      <div className="hero-rail">
        <div className="now" key={scene.id}>
          <span className="label">{idx === 0 ? 'The diffuser' : `No. ${String(idx).padStart(2, '0')} · ${scene.family === 'him' ? 'For him' : 'For her'}`}</span>
          <b className="serif">{scene.name}</b>
          <span className="place">{scene.place}</span>
          {idx > 0 && <span className="sub">{scene.notes.join(' · ')}</span>}
          {idx > 0 && <button className="add" onClick={() => addScent(scene)}>Add to bag <span>{formatPrice(scene.price)}</span></button>}
        </div>
        <ol className="scenes" aria-label="Choose a scent">
          {SCENES.map((s, i) => (
            <li key={s.id}>
              <button className={i === idx ? 'on' : ''} aria-current={i === idx} onClick={() => choose(i)}>
                <span className="dot" style={i > 0 ? { background: s.accent } : undefined} />
                <span className="nm">{s.name}</span>
                {i === idx && auto && inView && <span className="bar" style={{ animationDuration: `${HOLD}ms` }} />}
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
