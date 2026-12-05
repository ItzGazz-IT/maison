import { useEffect, useMemo, useRef, useState } from 'react';
import { FREE_DELIVERY, PAIRS, SCENTS, bagItem, formatPrice, formatRand, scentById } from '../data/site.js';
import { href } from '../router.js';
import { useStore } from '../store.jsx';
import { useScrollProgress, ramp } from '../hooks/useScrollProgress.js';
import { scrollToId } from '../hooks/useSmoothScroll.js';
import Reveal from '../components/Reveal.jsx';
import Tilt from '../components/Tilt.jsx';
import { DiscoveryTile, DuoTile, RefillTile, SixTile } from '../components/Sets.jsx';

const LAYERS = [['Top', 'The first breath, when the cap comes off'], ['Heart', 'What the cabin smells of on the drive'], ['Base', 'What stays in the seats afterwards']];

/* Full-screen drive: the scent's own footage, pushing in slowly as you scroll away from it. */
function Drive({ s }) {
  const vid = useRef(null);
  const phone = useMemo(() => window.matchMedia('(max-width: 899px)').matches, []);
  const motion = useMemo(() => !(navigator.connection && navigator.connection.saveData), []);
  const ref = useRef(null);
  // as the page scrolls, the drive pushes in and darkens (one rAF per frame at most)
  useEffect(() => {
    let raf = 0;
    const on = () => { raf = 0; ref.current?.style.setProperty('--sp', Math.min(1, window.scrollY / window.innerHeight).toFixed(3)); };
    const q = () => { if (!raf) raf = requestAnimationFrame(on); };
    on(); window.addEventListener('scroll', q, { passive: true });
    return () => { window.removeEventListener('scroll', q); cancelAnimationFrame(raf); };
  }, []);
  useEffect(() => { vid.current?.play().catch(() => {}); }, [s.id]);
  const fp = `${s.frame[1] * 100}% ${s.frame[2] * 100}%`;
  return (
    <div className="sp-drive" ref={ref} aria-hidden="true">
      {motion
        ? <video ref={vid} key={s.id} src={phone ? s.scene.mobile : s.scene.video} poster={phone ? s.scene.mobilePoster : s.scene.poster}
                 style={{ objectPosition: phone ? '50% 45%' : fp, transformOrigin: fp }} muted loop playsInline autoPlay preload="auto" />
        : <img src={phone ? s.scene.mobilePoster : s.scene.poster} alt="" style={{ objectPosition: phone ? '50% 45%' : fp }} />}
      <span className="sp-shade" />
    </div>
  );
}

/* Top, heart and base, drawn down a gold line as the section scrolls past. */
function Notes({ s }) {
  const [p, setP] = useState(0);
  const ref = useScrollProgress(setP, { mode: 'through', end: .25 });
  return (
    <section className="sp-notes" ref={ref}>
      <div className="wrap sp-notes-in">
        <div>
          <Reveal as="p" className="eyebrow">The notes</Reveal>
          <Reveal as="h2" delay={60}>How {s.name}<br /><em>unfolds.</em></Reveal>
          <Reveal as="p" delay={120} className="lede">{s.allNotes}.</Reveal>
          <ol className="sp-layers" style={{ '--line': ramp(p, .1, .9) }}>
            {s.notes.map((n, k) => {
              const t = ramp(p, .15 + k * .22, .35 + k * .22);
              return (
                <li key={n} style={{ '--t': t }} className={t > .5 ? 'on' : ''}>
                  <span className="lv">{LAYERS[k][0]}</span>
                  <b className="serif">{n}</b>
                  <small>{LAYERS[k][1]}</small>
                </li>
              );
            })}
          </ol>
        </div>
        <Reveal className="sp-bottle">
          <Tilt className="sp-bottle-tilt" max={9}>
            <img src={s.img} alt={`The ${s.name} diffuser`} loading="lazy" />
            <span className="sp-glow" />
          </Tilt>
        </Reveal>
      </div>
    </section>
  );
}

function Share({ s }) {
  const [done, setDone] = useState(false);
  const go = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: `${s.name} · Maison d’Or`, text: s.line, url });
      else { await navigator.clipboard.writeText(url); setDone(true); setTimeout(() => setDone(false), 2200); }
    } catch {}
  };
  return <button className="text-link light" onClick={go}>{done ? 'Link copied' : 'Share this scent'}</button>;
}

export default function ScentPage({ id }) {
  const s = scentById(id) || SCENTS[0];
  const { add, scent, setScentId, picked } = useStore();
  const i = SCENTS.indexOf(s);
  const prev = SCENTS[(i + SCENTS.length - 1) % SCENTS.length], next = SCENTS[(i + 1) % SCENTS.length];
  const [pairId, why] = PAIRS[s.id];
  const pair = scentById(pairId);
  const mine = picked && scent.id === s.id;
  useEffect(() => { window.dispatchEvent(new CustomEvent('md:scene', { detail: s.id })); }, [s.id]);   // the cabin sound follows the weather

  return (
    <div className="scent-page" style={{ '--accent': s.accent }}>
      <section className="sp-hero" aria-label={s.name}>
        <Drive s={s} />
        <div className="wrap sp-hero-in" key={s.id}>
          <nav className="crumbs" aria-label="Breadcrumb">
            <a href={href.shop()}>Shop</a><i>/</i><a href={href.shop(s.family)}>{s.family === 'him' ? 'For him' : 'For her'}</a>
          </nav>
          <p className="sp-num">{String(i + 1).padStart(2, '0')} <i>/ 06</i></p>
          <h1 className="serif">{s.name}</h1>
          <p className="sp-place">{s.place}</p>
          <p className="sp-line">{s.line}</p>
          <div className="sp-buy">
            <button className="btn" onClick={() => { setScentId(s.id); add(bagItem('diffuser', s.id)); }}>Add to bag <span>{formatPrice(s.price)}</span></button>
            <button className={`sp-mine ${mine ? 'on' : ''}`} aria-pressed={mine} onClick={() => setScentId(s.id)}>{mine ? 'Your scent' : 'Make it mine'}</button>
          </div>
          <p className="sp-spec">8 ml glass · wooden cap and cord · free delivery over {formatRand(FREE_DELIVERY)}</p>
        </div>
        <button className="sp-down" onClick={() => scrollToId('notes')} aria-label="Scroll to the notes"><i /></button>
      </section>

      <div id="notes"><Notes s={s} /></div>

      <section className="sp-more">
        <div className="wrap">
          <header className="sec-head">
            <Reveal as="h2">{s.name}, <em>also in</em></Reveal>
            <Reveal as="p" delay={80} className="lede">Top it up with a refill, pair it in a duo, or try it with the rest of the {s.family === 'him' ? 'For Him' : 'For Her'} trio.</Reveal>
          </header>
          <ul className="set-row">
            <RefillTile id={s.id} />
            <DuoTile first={s.id} delay={80} key={`duo-${s.id}`} />
            <DiscoveryTile edition={s.family} delay={160} key={`dsc-${s.id}`} />
            <SixTile delay={240} />
          </ul>
          <p className="swipe-hint" aria-hidden="true">Swipe for more →</p>
        </div>
      </section>

      <section className="sp-pair" style={{ '--pair': pair.accent }}>
        <a className="wrap sp-pair-in" href={href.scent(pair.id)}>
          <img src={pair.img} alt="" loading="lazy" />
          <div>
            <Reveal as="p" className="eyebrow">Pairs well with</Reveal>
            <Reveal as="h2" delay={60} className="serif">{pair.name}</Reveal>
            <Reveal as="p" delay={120} className="lede">{why}</Reveal>
            <span className="text-link light">Step into {pair.name}</span>
          </div>
        </a>
      </section>

      <nav className="sp-next" aria-label="More fragrances">
        {[['Previous', prev], ['Next', next]].map(([t, x]) => (
          <a key={t} href={href.scent(x.id)} style={{ '--accent': x.accent, backgroundImage: `url(${x.scene.mobilePoster})` }}>
            <small>{t}</small><b className="serif">{x.name}</b><span>{x.place}</span>
          </a>
        ))}
      </nav>
      <div className="wrap sp-share"><Share s={s} /><a className="text-link light" href={href.shop('fragrances')}>All six fragrances</a></div>
    </div>
  );
}
