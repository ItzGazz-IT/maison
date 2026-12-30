import { useEffect, useMemo, useRef, useState } from 'react';
import Reveal from '../components/Reveal.jsx';
import { useInView } from '../hooks/useInView.js';
import { prefersReducedMotion, scrollToId } from '../hooks/useSmoothScroll.js';
import { WAX, WAX_BURNER_NOTE, WAX_COLLECTIONS, WAX_COUNT, WAX_FLOAT, WAX_GIFTS, WAX_SCENTS, WAX_SUMMER, waxBagItem, waxOrder, waxSetOrder } from '../data/wax.js';
import { useStore } from '../store.jsx';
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
        <p className="lede wax-rise">Hand-poured wax melts in {WAX_COUNT} signature scents and {WAX_COLLECTIONS.length} collections. Each one is moulded in the shape of its scent: roses, berries, little clouds, stars, and now bees and suns for summer.</p>
        <div className="wax-ctas wax-rise d2">
          <a className="btn" href="#gifts">Shop the gift sets</a>
          <a className="text-link light" href="#build">Build your own set</a>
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

/* Build your set: pick the set, then tap scents to fill it (doubles allowed), or leave it to Heather. */
function Builder({ set, setSet, picks, setPicks, assorted, setAssorted }) {
  const { add: addToBag } = useStore();
  const total = Object.values(picks).reduce((a, b) => a + b, 0);
  const left = set.melts - total;
  const ready = assorted || left === 0;
  const add = (id) => { if (left > 0) { setAssorted(false); setPicks({ ...picks, [id]: (picks[id] || 0) + 1 }); } };
  const take = (id) => { const n = (picks[id] || 0) - 1; const p = { ...picks }; if (n > 0) p[id] = n; else delete p[id]; setPicks(p); };
  const chosen = WAX_SCENTS.filter((s) => picks[s.id]);
  return (
    <section className="wax-build" id="build" aria-labelledby="wax-build-h">
      <div className="wrap">
        <header className="shop-block-head">
          <div>
            <Reveal as="p" className="eyebrow">Build your set</Reveal>
            <Reveal as="h2" delay={60} id="wax-build-h">Choose your <em>scents</em></Reveal>
          </div>
          <Reveal as="p" delay={120} className="lede">Pick a set, then tap the scents you want. Doubles are welcome. Not sure? Leave it to Heather.</Reveal>
        </header>

        <div className="wax-build-sets" role="radiogroup" aria-label="Choose a set">
          {WAX_GIFTS.map((g) => (
            <button key={g.id} type="button" role="radio" aria-checked={g.id === set.id} className={`wax-set-pick ${g.id === set.id ? 'on' : ''}`} onClick={() => setSet(g.id)}>
              <img src={g.img800} alt="" />
              <span className="n serif">{g.name}</span>
              <span className="m">{g.melts} melts · R{g.price}</span>
            </button>
          ))}
        </div>

        <div className="wax-build-main">
          <div className="wax-build-grid">
            {[...WAX_COLLECTIONS].sort((a, b) => b.isNew - a.isNew).map((c) => (
              <div key={c.id} className={`wax-build-col ${c.isNew ? 'is-new' : ''}`}>
                <p className="eyebrow">{c.name.replace('The ', '').replace(' Collection', '')}{c.isNew && <span className="wax-new">New</span>}</p>
                <ul>
                  {c.scents.map((sc) => {
                    const n = picks[sc.id] || 0;
                    return (
                      <li key={sc.id} className={n ? 'on' : ''}>
                        <button type="button" className="wax-chip" onClick={() => add(sc.id)} disabled={left === 0 && !n} aria-label={`Add ${sc.name}`}>
                          <img src={sc.img} alt="" width="44" height="44" />
                          <span><b>{sc.name}</b><i>{sc.scent}</i></span>
                        </button>
                        {n > 0 && (
                          <span className="wax-step">
                            <button type="button" onClick={() => take(sc.id)} aria-label={`One less ${sc.name}`}>−</button>
                            <output aria-live="polite">{n}</output>
                            <button type="button" onClick={() => add(sc.id)} disabled={left === 0} aria-label={`One more ${sc.name}`}>+</button>
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>

          <aside className="wax-summary" aria-live="polite">
            <p className="eyebrow">Your set</p>
            <h3 className="serif">{set.name}</h3>
            <p className="wax-sum-price">R{set.price}</p>
            <div className="wax-slots" aria-hidden="true">
              {Array.from({ length: set.melts }, (_, i) => {
                const flat = chosen.flatMap((sc) => Array(picks[sc.id]).fill(sc));
                const sc = flat[i];
                return <span key={i} className={sc ? 'full' : ''}>{sc && <img src={sc.img} alt="" />}</span>;
              })}
            </div>
            <p className="wax-count">{assorted ? 'Heather will choose your melts' : left > 0 ? `${total} of ${set.melts} chosen · ${left} to go` : 'All melts chosen'}</p>
            {chosen.length > 0 && !assorted && <ul className="wax-chosen">{chosen.map((sc) => <li key={sc.id}>{picks[sc.id]}× {sc.name}</li>)}</ul>}
            <label className="wax-assorted">
              <input type="checkbox" checked={assorted} onChange={(e) => { setAssorted(e.target.checked); if (e.target.checked) setPicks({}); }} />
              <span>Let Heather choose (assorted)</span>
            </label>
            <button type="button" className={`btn ${ready ? '' : 'off'}`} aria-disabled={!ready}
               onClick={() => ready && addToBag(waxBagItem(set, picks, assorted))}>Add to bag · R{set.price}</button>
            {ready && <a className="text-link wax-wa" href={waxSetOrder(set, picks, assorted)}>Or order on WhatsApp</a>}
            {!ready && <p className="wax-hint">Choose {left} more, or let Heather choose.</p>}
            {(total > 0) && <button type="button" className="wax-clear" onClick={() => setPicks({})}>Clear scents</button>}
          </aside>
        </div>
      </div>
    </section>
  );
}

/* Wax Appeal by Heather: hand-poured wax melts in four collections, paid at checkout or ordered on WhatsApp. */
export default function WaxAppealPage() {
  const { add: addToBag } = useStore();
  /* One scent on its own: a Melt Me Again refill pack, all six melts in that scent. */
  const REFILL = WAX_GIFTS.find((g) => g.id === 'melt-me-again');
  const buySix = (id) => addToBag(waxBagItem(REFILL, { [id]: REFILL.melts }, false));
  const [setId, setSetId] = useState('the-little-melt');
  const [picks, setPicks] = useState({});
  const [assorted, setAssorted] = useState(false);
  const set = WAX_GIFTS.find((g) => g.id === setId);
  const total = Object.values(picks).reduce((a, b) => a + b, 0);
  const [buildRef, buildInView] = useInView({ live: true, margin: '0px' });
  const [touched, setTouched] = useState(false);

  // a smaller set keeps only as many melts as fit
  const chooseSet = (id) => {
    const g = WAX_GIFTS.find((x) => x.id === id); setSetId(id);
    let room = g.melts; const p = {};
    for (const sc of WAX_SCENTS) { const n = Math.min(picks[sc.id] || 0, room); if (n) { p[sc.id] = n; room -= n; } }
    setPicks(p);
  };
  /* Summer set: The Scent Affair (6 melts), all summer: one of each citronella blend plus a second Buzz Off. Ready to add. */
  const summerSet = () => {
    setSetId('the-scent-affair'); setAssorted(false); setTouched(true);
    setPicks({ ...Object.fromEntries(WAX_SUMMER.scents.map((s) => [s.id, 1])), [WAX_SUMMER.scents[0].id]: 2 });
    scrollToId('build');
  };
  const pickSet = (id) => { chooseSet(id); setTouched(true); scrollToId('build'); };
  const addScent = (id) => {
    setTouched(true); setAssorted(false);
    if (total >= set.melts) { scrollToId('build'); return; }
    setPicks({ ...picks, [id]: (picks[id] || 0) + 1 });
  };
  const bar = useMemo(() => touched && !buildInView, [touched, buildInView]);

  return (
    <div className="wax-page">
      <WaxHero />

      <section className="wax-facts wrap" aria-label="At a glance">
        <Reveal><Count to={WAX_COUNT} /><span>signature scents</span></Reveal>
        <Reveal delay={80}><Count to={WAX_COLLECTIONS.length} /><span>collections</span></Reveal>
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
                    <button type="button" className="wax-order" onClick={() => pickSet(g.id)} aria-label={`Choose scents for ${g.name}`}>Choose scents</button>
                  </div>
                </div>
              </Reveal>
            ))}
          </ul>
          <p className="wax-note">{WAX_BURNER_NOTE} Choose your scents below, or let Heather choose.</p>
        </div>
      </section>

      <section className="wax-summer" aria-labelledby="summer-h">
        <div className="wax-summer-bg" aria-hidden="true"><img src={WAX_SUMMER.img} alt="" loading="lazy" /></div>
        <div className="wax-summer-sun" aria-hidden="true" />
        <div className="wrap wax-summer-in">
          <div className="wax-summer-copy">
            <Reveal as="p" className="eyebrow">Just poured <span className="wax-new">New</span></Reveal>
            <Reveal as="h2" id="summer-h" delay={60}>The Summer <em>Collection</em></Reveal>
            <Reveal as="p" delay={120} className="lede">{WAX_SUMMER.line} Five citronella blends for long evenings on the stoep, with the mozzies kept at bay.</Reveal>
            <Reveal delay={180} className="wax-summer-cta">
              <button type="button" className="btn" onClick={summerSet}>Build a summer set · R140</button>
              <a className="text-link light" href="#wax-summer">Or buy any scent, 6 for R{REFILL.price}</a>
            </Reveal>
            <Reveal as="p" delay={220} className="wax-summer-small">The Scent Affair, all summer: a burner, tealights and six citronella melts (one of each, plus an extra Buzz Off). Swap any you like before adding it to the bag.</Reveal>
          </div>
          <ul className="wax-summer-melts">
            {WAX_SUMMER.scents.map((s, k) => (
              <Reveal as="li" key={s.id} delay={120 + k * 90}>
                <img src={s.img} alt="" width="120" height="120" loading="lazy" style={{ animationDelay: `${-k * 1.1}s` }} />
                <b className="serif">{s.name}</b>
                <span>{s.scent}</span>
                <button type="button" className="wax-six" onClick={() => buySix(s.id)} aria-label={`Buy 6 ${s.name} melts for R${REFILL.price}`}>6 for R{REFILL.price}</button>
              </Reveal>
            ))}
          </ul>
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
                <Reveal as="p" className="eyebrow">Collection {String(i + 1).padStart(2, '0')}{c.isNew && <span className="wax-new">New</span>}</Reveal>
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
                      <span className="wax-buy">
                        <button type="button" className={`wax-order ${picks[s.id] ? 'added' : ''}`} onClick={() => addScent(s.id)} aria-label={`Add ${s.name} to your set`}>
                          {picks[s.id] ? `In set · ${picks[s.id]}` : 'Add to set'}
                        </button>
                        <button type="button" className="wax-six" onClick={() => buySix(s.id)} aria-label={`Buy 6 ${s.name} melts for R${REFILL.price}`}>
                          6 for R{REFILL.price}
                        </button>
                      </span>
                    </Reveal>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        ))}
      </div>

      <div ref={buildRef}>
        <Builder set={set} setSet={chooseSet} picks={picks} setPicks={(p) => { setPicks(p); setTouched(true); }} assorted={assorted} setAssorted={setAssorted} />
      </div>

      <div className={`wax-bar ${bar ? 'show' : ''}`} aria-hidden={!bar}>
        <span className="serif">{set.name}</span>
        <span className="c">{assorted ? 'Heather’s choice' : `${total} of ${set.melts} melts`}</span>
        <button type="button" className="btn" tabIndex={bar ? 0 : -1} onClick={() => scrollToId('build')}>Review your set</button>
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
          <Reveal as="p" delay={120} className="lede">Choose a set and your scents, and Heather will arrange your order and delivery.</Reveal>
          <Reveal delay={180} className="sec-more"><a className="btn" href="#build">Build your set</a> <a className="text-link light" href={waxOrder()}>Or just say hello on WhatsApp</a></Reveal>
        </div>
      </section>
    </div>
  );
}
