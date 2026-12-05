import { useEffect, useRef, useState } from 'react';
import { SCENTS, bagItem, formatPrice } from '../data/site.js';
import { useStore } from '../store.jsx';
import Reveal from './Reveal.jsx';
import Tilt from './Tilt.jsx';
import { href } from '../router.js';

const FILTERS = [['all', 'All six'], ['him', 'For him'], ['her', 'For her']];
const LAYERS = ['Top', 'Heart', 'Base'];
const fine = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/*
  Each card holds its scent's drive. Hover it (or, on a phone, let it reach the middle of the screen)
  and the still turns into the drive, while the notes rise through the card like vapour: top, heart, base.
*/
export function Card({ s, i, onAdd, mine, onPick }) {
  const [live, setLive] = useState(false);
  const box = useRef(null), vid = useRef(null);
  const motion = useRef(!(navigator.connection && navigator.connection.saveData));

  useEffect(() => {
    if (fine() || !motion.current) return;
    // phones: the card in the middle of the screen comes alive (the side margins keep it to the one in view when swiping)
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { rootMargin: '-38% -22% -38% -22%' });
    io.observe(box.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    const v = vid.current; if (!v || !motion.current) return;
    if (live) {
      if (!v.getAttribute('src')) v.setAttribute('src', s.scene.mobile);
      v.play().catch(() => {});
    } else {
      const t = setTimeout(() => v.pause(), 700);
      return () => clearTimeout(t);
    }
  }, [live, s]);

  const hover = (on) => () => { if (fine() && motion.current) setLive(on); };
  return (
    <Reveal as="li" delay={(i % 4) * 70} className={`card ${live ? 'live' : ''} ${mine ? 'mine' : ''}`} style={{ '--accent': s.accent }}
            onPointerEnter={hover(true)} onPointerLeave={hover(false)}>
      <Tilt className="card-tilt" max={10}>
        <div className="card-img z1" ref={box} onClick={() => { window.location.hash = href.scent(s.id); }}>
          <button className="card-pick" onClick={(e) => { e.stopPropagation(); onPick(s); }} aria-pressed={mine}>{mine ? 'Your scent' : 'Make it mine'}</button>
          <img src={s.img} alt={`${s.name} diffuser`} loading="lazy" />
          <video ref={vid} className="card-vid" muted loop playsInline preload="none" aria-hidden="true" />
          <span className="card-tint" />
          <div className="vapour" aria-hidden="true">
            {s.notes.map((n, k) => (
              <span key={n} style={{ '--k': k }}><small>{LAYERS[k]}</small><em>{n}</em></span>
            ))}
          </div>
          <span className="card-place">{s.place}</span>
        </div>
        <div className="card-body z2">
          <span className="fam">{s.family === 'him' ? 'For him' : 'For her'}</span>
          <h3 className="serif"><a href={href.scent(s.id)}>{s.name}</a></h3>
          <p>{s.allNotes}</p>
          <div className="card-foot">
            <span className="price">{formatPrice(s.price)}</span>
            <a className="quick more" href={href.scent(s.id)}>Discover</a>
            <button className="quick" onClick={() => onAdd(s)}>Add to bag</button>
          </div>
        </div>
      </Tilt>
    </Reveal>
  );
}

/* The six cards, filtered. Used on the home page and in the shop. */
export function ScentGrid({ family = 'all' }) {
  const { add, setScentId, scent, picked } = useStore();
  const list = SCENTS.filter((s) => family === 'all' || s.family === family);
  const onAdd = (s) => { setScentId(s.id); add(bagItem('diffuser', s.id)); };
  // on phones the grid is a row you swipe through; the dots follow it and take you to a card
  const row = useRef(null);
  const [at, setAt] = useState(0);
  const step = () => { const el = row.current; const c = el?.children[1]; return c ? c.offsetLeft - el.children[0].offsetLeft : 1; };
  const onScroll = () => { const el = row.current; if (el) setAt(Math.min(list.length - 1, Math.round(el.scrollLeft / step()))); };
  const goTo = (i) => row.current?.scrollTo({ left: i * step(), behavior: 'smooth' });
  useEffect(() => { row.current?.scrollTo({ left: 0 }); setAt(0); }, [family]);
  return (
    <>
      <ul className="grid wrap" ref={row} onScroll={onScroll}>
        {list.map((s, i) => <Card key={s.id} s={s} i={i} onAdd={onAdd} mine={picked && scent.id === s.id} onPick={(x) => setScentId(x.id)} />)}
      </ul>
      <div className="grid-dots" role="group" aria-label="Fragrances">
        {list.map((s, i) => (
          <button key={s.id} className={i === at ? 'on' : ''} style={{ '--accent': s.accent }} onClick={() => goTo(i)} aria-label={`Show ${s.name}`} aria-current={i === at} />
        ))}
        <span>{String(at + 1).padStart(2, '0')} / {String(list.length).padStart(2, '0')}</span>
      </div>
    </>
  );
}

export default function Collection() {
  const [f, setF] = useState('all');
  return (
    <section id="collection" className="collection">
      <header className="sec-head wrap">
        <Reveal as="h2">The collection</Reveal>
        <Reveal as="p" delay={80} className="lede">Six fragrances, each made for a closed cabin, not a dressing table. Each one comes with its own drive: open one to step inside it.</Reveal>
        <div className="filters" role="tablist" aria-label="Filter scents">
          {FILTERS.map(([id, label]) => (
            <button key={id} role="tab" aria-selected={f === id} className={f === id ? 'on' : ''} onClick={() => setF(id)}>{label}</button>
          ))}
        </div>
      </header>
      <ScentGrid family={f} />
      <div className="wrap sec-more"><a className="text-link light" href={href.shop()}>Shop everything: sets, gifts and refills</a></div>
    </section>
  );
}
