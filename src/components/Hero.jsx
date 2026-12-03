import { useEffect, useRef, useState } from 'react';
import { IMAGES, SCENTS, formatPrice } from '../data/site.js';
import { useStore } from '../store.jsx';
import { useInView } from '../hooks/useInView.js';
import { prefersReducedMotion } from '../hooks/useSmoothScroll.js';
import MirrorScene from './MirrorScene.jsx';

const SCENES = [{ id: 'mirror', name: 'On the mirror' }, ...SCENTS];
const HOLD = { mirror: 9000, scent: 6000 };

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

  // Autoplay through the scenes while the hero is on screen; any choice stops it.
  useEffect(() => {
    if (!auto || !inView) return;
    const t = setTimeout(() => setIdx((i) => (i + 1) % SCENES.length), idx === 0 ? HOLD.mirror : HOLD.scent);
    return () => clearTimeout(t);
  }, [idx, auto, inView]);
  useEffect(() => { setSeen((s) => new Set([...s, idx, (idx + 1) % SCENES.length])); }, [idx]);

  const choose = (i) => { setAuto(false); setIdx(i); if (i > 0) setScentId(SCENES[i].id); };

  // Pointer light and tilt (CSS variables), plus scroll depth. One rAF per frame at most.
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
    <section className={`hero is-${scene.id === 'mirror' ? 'mirror' : 'scent'}`} ref={viewRef} aria-label="Maison d’Or">
      <div className="hero-stage" ref={stage}>
        <div className={`scene mirror ${idx === 0 ? 'on' : ''}`}>
          <img className={`mirror-img ${glReady ? 'gl-ready' : ''}`} src={IMAGES.mirror} srcSet={`${IMAGES.mirror900} 900w, ${IMAGES.mirror} 1448w`} sizes="100vw"
               alt="A Maison d’Or diffuser hanging from a car’s rear-view mirror at dusk" fetchpriority="high" />
          {gl && <MirrorScene active={idx === 0 && inView} onReady={() => setGlReady(true)} onFail={() => setGl(false)} />}
        </div>
        {SCENTS.map((s, i) => (
          <div key={s.id} className={`scene scent ${idx === i + 1 ? 'on' : ''}`} style={{ '--accent': s.accent }} aria-hidden={idx !== i + 1}>
            {seen.has(i + 1) && <>
              <img className="scent-bg" src={s.bg} alt="" />
              <span className="scent-light" />
              <figure className="scent-frame">
                <img src={s.img} alt={`${s.name} diffuser photographed on ${s.setting.toLowerCase()}`} />
                <span className="sheen" />
              </figure>
            </>}
          </div>
        ))}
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
          {idx === 0
            ? <span className="sub">Hung from the rear-view mirror</span>
            : <span className="sub">{scene.notes.join(' · ')}</span>}
          {idx > 0 && <button className="add" onClick={() => addScent(scene)}>Add to bag <span>{formatPrice(scene.price)}</span></button>}
        </div>
        <ol className="scenes" aria-label="Choose a scene">
          {SCENES.map((s, i) => (
            <li key={s.id}>
              <button className={i === idx ? 'on' : ''} aria-current={i === idx} onClick={() => choose(i)}>
                <span className="dot" style={i > 0 ? { background: s.accent } : undefined} />
                <span className="nm">{s.name}</span>
                {i === idx && auto && inView && <span className="bar" style={{ animationDuration: `${i === 0 ? HOLD.mirror : HOLD.scent}ms` }} />}
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
