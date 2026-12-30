import { useEffect, useRef, useState } from 'react';
import Reveal from '../components/Reveal.jsx';
import { useInView } from '../hooks/useInView.js';
import { prefersReducedMotion } from '../hooks/useSmoothScroll.js';
import { WAX, WAX_BURNER_NOTE, WAX_COLLECTIONS, WAX_COUNT, WAX_FLOAT, WAX_GIFTS, waxOrder } from '../data/wax.js';
import { formatRand } from '../data/site.js';

const STEPS = [
  ['Choose a shape', 'Place one or two melts in the dish of a wax melt burner. A rose, a star or a little bear is plenty for a room.'],
  ['Add a little heat', 'Light a tealight beneath the dish. The wax softens slowly and the scent fills the room within about fifteen minutes.'],
  ['Let it set, enjoy it again', 'Blow out the tealight and let the wax set. Warm it again another evening, until the scent fades.'],
];

// H.264 where the browser has it, VP9 WebM elsewhere (as on the home page).
const ext = () => (document.createElement('video').canPlayType('video/mp4; codecs="avc1.640028"') ? 'mp4' : 'webm');

/* The opening: the burner glowing in a loop, melts drifting up past it, a little parallax under the pointer. */
function WaxHero() {
  const [phone] = useState(() => window.matchMedia('(max-width: 899px)').matches);
  const [motion] = useState(() => !prefersReducedMotion() && !(navigator.connection && navigator.connection.saveData));
  const [ref, inView] = useInView({ live: true, margin: '0px' });
  const vid = useRef(null);
  const src = phone ? WAX.loop.mobile : WAX.loop.video;

  useEffect(() => {                       // play only while the opening is on screen
    const v = vid.current; if (!v) return;
    if (inView) v.play().catch(() => {}); else v.pause();
  }, [inView]);

  useEffect(() => {                       // pointer parallax as CSS variables, one frame at a time
    const el = ref.current; if (!el || !motion || phone) return;
    let raf = 0, px = 0, py = 0;
    const move = (e) => {
      px = e.clientX / window.innerWidth - 0.5; py = e.clientY / window.innerHeight - 0.5;
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; el.style.setProperty('--px', px.toFixed(3)); el.style.setProperty('--py', py.toFixed(3)); });
    };
    el.addEventListener('pointermove', move);
    return () => { el.removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, [motion, phone]);   // eslint-disable-line react-hooks/exhaustive-deps

  const alt = 'Heather’s ceramic wax burner glowing with a flickering tealight, scent rising from a pool of rose-pink wax, with rose, heart, star, shell and bow wax melts around it';
  return (
    <section className="wax-hero" ref={ref}>
      {motion
        ? <video ref={vid} className="wax-hero-img" src={`${src}.${ext()}`} poster={`${src}.webp`} muted loop playsInline preload="auto" aria-label={alt} />
        : <img className="wax-hero-img" src={WAX.hero} srcSet={`${WAX.hero960} 960w, ${WAX.hero} 1800w`} sizes="100vw" alt={alt} />}
      <div className="wax-hero-shade" aria-hidden="true" />
      {motion && (
        <div className="wax-float" aria-hidden="true">
          {WAX_FLOAT.map((s, i) => <img key={s} src={s} alt="" className={`f${i}`} />)}
        </div>
      )}
      <div className="wrap wax-hero-in">
        <img className="wax-badge" src={WAX.logo} alt="Wax Appeal by Heather, hand-poured wax melts" width="140" height="140" />
        <p className="eyebrow">A new addition to the house</p>
        <h1><span className="wax-line">Wax Appeal</span><br /><em className="wax-line d2">by Heather.</em></h1>
        <p className="lede wax-rise">Hand-poured wax melts in {WAX_COUNT} signature scents and four collections. Each one is moulded in the shape of its scent: roses, berries, little clouds and stars.</p>
        <div className="wax-ctas wax-rise d2">
          <a className="btn" href="#gifts">Shop the gift sets</a>
          <a className="text-link light" href={waxOrder()}>Order on WhatsApp</a>
        </div>
      </div>
      <a className="wax-scroll" href="#gifts" aria-label="Scroll to the collections"><span /></a>
    </section>
  );
}

/* A number that counts up once it comes into view. */
function Count({ to }) {
  const [ref, inView] = useInView();
  const [n, setN] = useState(() => (prefersReducedMotion() ? to : 0));
  useEffect(() => {
    if (!inView || n === to) return;
    const t0 = performance.now(); let raf = 0;
    const tick = (t) => { const p = Math.min(1, (t - t0) / 1400); setN(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView]);   // eslint-disable-line react-hooks/exhaustive-deps
  return <b ref={ref}>{n}</b>;
}

/* Wax Appeal by Heather: hand-poured wax melts in four collections, ordered on WhatsApp. */
export default function WaxAppealPage() {
  return (
    <div className="wax-page">
      <WaxHero />

      <section className="wax-facts wrap" aria-label="At a glance">
        <Reveal><Count to={WAX_COUNT} /><span>signature scents</span></Reveal>
        <Reveal delay={80}><Count to={4} /><span>collections</span></Reveal>
        <Reveal delay={160}><b>By hand</b><span>poured in small batches by Heather</span></Reveal>
      </section>

      <section className="wax-gifts" id="gifts">
        <div className="wrap">
          <header className="shop-block-head">
            <div>
              <Reveal as="p" className="eyebrow">The Gift Collection</Reveal>
              <Reveal as="h2" delay={60}>Ready to <em>give</em></Reveal>
            </div>
            <Reveal as="p" delay={120} className="lede">A ceramic burner, Heather’s melts and tealights, boxed in black with the gold seal. Or refills for the burner you already have.</Reveal>
          </header>
          <ul className="wax-gift-grid">
            {WAX_GIFTS.map((g, i) => (
              <Reveal as="li" key={g.id} delay={(i % 4) * 80} className="wax-gift">
                <div className="wax-gift-img">
                  <img src={g.img800} srcSet={`${g.img800} 800w, ${g.img} 1600w`} sizes="(max-width: 899px) 100vw, 25vw"
                    alt={`${g.name}: ${g.includes.join(', ').toLowerCase()}`} loading="lazy" />
                </div>
                <div className="wax-gift-body">
                  <h3 className="serif">{g.name}</h3>
                  <p className="wax-gift-line">{g.line}</p>
                  <ul>{g.includes.map((x) => <li key={x}>{x}</li>)}</ul>
                  <div className="wax-gift-foot">
                    <span className="wax-price">{formatRand(g.price)}</span>
                    <a className="wax-order" href={waxOrder(g.name)} aria-label={`Order ${g.name} on WhatsApp`}>Order</a>
                  </div>
                </div>
              </Reveal>
            ))}
          </ul>
          <p className="wax-note">{WAX_BURNER_NOTE} Choose your scents from the collections below when you order.</p>
        </div>
      </section>

      <div id="collections">
        {WAX_COLLECTIONS.map((c, i) => (
          <section key={c.id} className={`wax-col ${i % 2 ? 'flip' : ''}`} id={`wax-${c.id}`}>
            <div className="wrap wax-col-in">
              <Reveal className="wax-col-img">
                <img src={c.img} srcSet={`${c.img800} 800w, ${c.img} 1600w`} sizes="(max-width: 899px) 100vw, 55vw"
                  alt={`${c.name}: ${c.scents.map((s) => s.shape.toLowerCase()).join(', ')} wax melts`} loading="lazy" />
              </Reveal>
              <div className="wax-col-copy">
                <Reveal as="p" className="eyebrow">Collection {String(i + 1).padStart(2, '0')}</Reveal>
                <Reveal as="h2" delay={60}>{c.name.replace(' Collection', '')} <em>Collection</em></Reveal>
                <Reveal as="p" delay={120} className="lede">{c.line}</Reveal>
                <ul className="wax-scents">
                  {c.scents.map((s, j) => (
                    <Reveal as="li" key={s.id} delay={160 + j * 60}>
                      <img src={s.img} alt="" width="64" height="64" loading="lazy" style={{ animationDelay: `${-j * 0.9}s` }} />
                      <div>
                        <h3 className="serif">{s.name}</h3>
                        <p>{s.scent} · shaped as {s.shape.toLowerCase()}</p>
                      </div>
                      <a className="wax-order" href={waxOrder(s.name)} aria-label={`Order ${s.name} on WhatsApp`}>Order</a>
                    </Reveal>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        ))}
      </div>

      <section className="wax-ritual">
        <div className="wrap">
          <header className="shop-block-head">
            <Reveal as="h2">The <em>ritual</em></Reveal>
            <Reveal as="p" delay={80} className="lede">Three steps, one tealight, and the whole room changes mood.</Reveal>
          </header>
          <ol className="tips">
            {STEPS.map(([t, d], i) => (
              <Reveal as="li" key={t} delay={i * 80}>
                <i>{String(i + 1).padStart(2, '0')}</i>
                <h3 className="serif">{t}</h3>
                <p>{d}</p>
              </Reveal>
            ))}
          </ol>
          <p className="wax-safety">Scented wax melts are not edible. For use in a suitable wax melt burner. Never leave a lit tealight unattended, and keep melts and burners away from children and pets.</p>
        </div>
      </section>

      <section className="wax-close">
        <div className="wrap">
          <Reveal><img className="wax-badge sm" src={WAX.logo} alt="" width="96" height="96" /></Reveal>
          <Reveal as="h2" delay={60}>A little heat. <em>A lot of personality.</em></Reveal>
          <Reveal as="p" delay={120} className="lede">Tell Heather which scents you’d like and she’ll arrange your order and delivery.</Reveal>
          <Reveal delay={180} className="sec-more"><a className="btn" href={waxOrder()}>Order on WhatsApp</a></Reveal>
        </div>
      </section>
    </div>
  );
}
