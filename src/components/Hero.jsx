import { useEffect, useRef, useState } from 'react';
import { IMAGES, MIRROR_LOOP, SCENTS, formatPrice } from '../data/site.js';
import { useStore } from '../store.jsx';
import { useInView } from '../hooks/useInView.js';
import { prefersReducedMotion } from '../hooks/useSmoothScroll.js';

// Scene 0 is the diffuser on its own; then one drive per scent. Real footage, slowed and looped.
const SCENES = [
  { id: 'mirror', name: 'On the mirror', place: 'Dusk, after the rain',
    scene: { img: IMAGES.mirror, img900: IMAGES.mirror900, frame: [1, .7, .45], ...MIRROR_LOOP } },
  ...SCENTS,
];
const HOLD = 8000;                                    // one full loop of each world

/* One drive per scene. Only the visible one plays; the one fading out keeps rolling until it is gone. */
function SceneLoop({ scene, on, phone, alt }) {
  const ref = useRef(null);
  useEffect(() => {
    const v = ref.current; if (!v) return;
    if (on) { v.play().catch(() => {}); return; }
    const t = setTimeout(() => v.pause(), 1600);
    return () => clearTimeout(t);
  }, [on]);
  const fp = `${scene.frame[1] * 100}% ${scene.frame[2] * 100}%`;
  return <video ref={ref} className="scene-vid" src={phone ? scene.mobile : scene.video} poster={phone ? scene.mobilePoster : scene.poster}
                style={{ objectPosition: phone ? '50% 45%' : fp, transformOrigin: fp }}
                muted loop playsInline preload={on ? 'auto' : 'metadata'} aria-label={alt} />;
}

export default function Hero() {
  const { add, setScentId } = useStore();
  const [idx, setIdx] = useState(0);
  const [auto, setAuto] = useState(() => !prefersReducedMotion());
  const [seen, setSeen] = useState(() => new Set([0, 1]));
  const [motion] = useState(() => !prefersReducedMotion() && !(navigator.connection && navigator.connection.saveData));
  const [phone] = useState(() => window.matchMedia('(max-width: 899px)').matches);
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
  useEffect(() => { window.dispatchEvent(new CustomEvent('md:scene', { detail: SCENES[idx].id })); }, [idx]);   // the cabin sound follows the weather

  const choose = (i) => { setAuto(false); setIdx(i); if (i > 0) setScentId(SCENES[i].id); };

  // Pointer parallax and scroll depth as CSS variables. One rAF per frame at most.
  useEffect(() => {
    const el = stage.current?.parentElement; if (!el || prefersReducedMotion()) return;   // vars on the section: stage and copy both use them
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
  const alt = (s, i) => (i === 0 ? 'A Maison d’Or diffuser hanging from a car’s rear-view mirror at dusk, after rain'
    : `The ${s.name} diffuser hanging from the rear-view mirror: ${s.place.toLowerCase()}`);

  return (
    <section className="hero" ref={viewRef} aria-label="Maison d’Or">
      <div className="hero-stage" ref={stage}>
        {SCENES.map((s, i) => (
          <div key={s.id} className={`scene ${idx === i ? 'on' : ''}`} aria-hidden={idx !== i}>
            {seen.has(i) && (motion
              ? <SceneLoop scene={s.scene} on={idx === i && inView} phone={phone} alt={alt(s, i)} />
              : <img className="mirror-img" style={{ objectPosition: `${s.scene.frame[1] * 100}% ${s.scene.frame[2] * 100}%`, '--z': s.scene.frame[0], transformOrigin: `${s.scene.frame[1] * 100}% ${s.scene.frame[2] * 100}%` }} src={s.scene.img} srcSet={`${s.scene.img900} 900w, ${s.scene.img} 1448w`} sizes="100vw"
                     alt={alt(s, i)} fetchpriority={i === 0 ? 'high' : undefined} />)}
          </div>
        ))}
        <div className="hero-glint" />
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
