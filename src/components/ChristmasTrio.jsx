import { useEffect, useRef, useState } from 'react';
import { SCENTS, bagItem, formatPrice, scentById, setById } from '../data/site.js';
import { useStore } from '../store.jsx';
import Reveal from './Reveal.jsx';

const asset = (name) => new URL(`../assets/${name}.webp`, import.meta.url).href;
const STAGE = asset('xmas-stage');          // the gift box photograph, with the note card left blank
const STAGE600 = asset('xmas-stage-600');
const SLOTS = ['First scent', 'Second scent'];
const MAXLEN = 90;

/* The photograph is 1122 × 1010. The note card's corners in it (top-left, top-right, bottom-right, bottom-left). */
const PHOTO_W = 1122;
const CARD = [[679, 480], [939, 436], [996, 616], [737, 665]];
const CARD_W = 270, CARD_H = 190;

/* A CSS matrix that maps a flat CARD_W × CARD_H box onto the card's four corners, so the writing sits on the card in perspective. */
function cardMatrix() {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = CARD;
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / den, h = (dx1 * dy3 - dx3 * dy1) / den;
  const a = (x1 - x0 + g * x1) / CARD_W, d = (y1 - y0 + g * y1) / CARD_W, gw = g / CARD_W;
  const b = (x3 - x0 + h * x3) / CARD_H, e = (y3 - y0 + h * y3) / CARD_H, hh = h / CARD_H;
  return `matrix3d(${[a, d, 0, gw, b, e, 0, hh, 0, 0, 1, 0, x0, y0, 0, 1].map((n) => +n.toFixed(6)).join(',')})`;
}
const MATRIX = cardMatrix();

/*
  The Christmas Gift Set: two fragrances, a black microfibre cloth and a note. Type the message and watch
  it appear, handwritten, on the card in the box. The message goes on the order in Shopify.
*/
export default function ChristmasTrio({ id = 'christmas' }) {
  const { add } = useStore();
  const set = setById('xmas');
  const [picks, setPicks] = useState(['noir', 'rouge']);
  const [msg, setMsg] = useState('');
  const [from, setFrom] = useState('');
  const stage = useRef(null);
  const choose = (i, v) => setPicks((p) => p.map((x, k) => (k === i ? v : x)));
  const shown = msg.trim() ? msg : 'Merry Christmas';
  const size = Math.max(24, Math.min(58, 58 - Math.max(0, shown.length - 14) * 0.9));

  // keep the writing layer the same size as the photograph
  useEffect(() => {
    const el = stage.current; if (!el) return undefined;
    const fit = () => el.style.setProperty('--k', String(el.clientWidth / PHOTO_W));
    fit();
    const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const note = `${shown}${from ? ` from ${from}` : ''}`;
  const buy = () => add(bagItem('xmas', picks, {
    key: `xmas:${[...picks].sort().join('+')}:${msg}:${from}`,
    detail: `${picks.map((p) => scentById(p).name).join(' + ')} · note: “${note}”`,
    note: `Christmas Gift Set note: “${note}”`,   // goes on the order in Shopify
  }));

  return (
    <section id={id} className="xmas">
      <div className="wrap xmas-in">
        <div className="xmas-stage" ref={stage} role="img"
             aria-label={`The Christmas Gift Set in its box: two diffusers, a black microfibre cloth and a note that reads ${note}`}>
          <img className="xmas-bg" src={STAGE} srcSet={`${STAGE600} 561w, ${STAGE} 1122w`} sizes="(max-width: 899px) 100vw, 50vw" alt="" loading="lazy" />
          <div className="xmas-layer" aria-hidden="true">
            <div className="xmas-card" style={{ transform: MATRIX, width: CARD_W, height: CARD_H }}>
              <p className="xmas-msg" style={{ fontSize: size }}>
                {[...shown].map((ch, i) => <span key={`${i}-${ch}`} style={{ '--i': i % 12 }}>{ch}</span>)}
              </p>
              {from && <p className="xmas-from">— {from}</p>}
            </div>
          </div>
          <span className="xmas-twinkle" aria-hidden="true" />
        </div>
        <div className="xmas-copy">
          <Reveal as="span" className="set-tag">Christmas · Limited edition</Reveal>
          <Reveal as="h2" delay={40}>The Christmas <em>Gift Set</em></Reveal>
          <Reveal as="p" delay={80} className="lede">Two fragrances of your choice, a black microfibre cloth and a note in your words, in a black gift box with gold ribbon. Type your message and see it on the card.</Reveal>
          <Reveal delay={140} className="gift-form xmas-form">
            {SLOTS.map((label, i) => (
              <div className="xmas-slot" key={label}>
                <label htmlFor={`${id}-s${i}`}>{label}</label>
                <select id={`${id}-s${i}`} value={picks[i]} onChange={(e) => choose(i, e.target.value)} style={{ '--accent': scentById(picks[i]).accent }}>
                  {SCENTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
            ))}
            <label htmlFor={`${id}-msg`}>Your message</label>
            <textarea id={`${id}-msg`} rows={2} maxLength={MAXLEN} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Merry Christmas" />
            <span className="count">{msg.length}/{MAXLEN}</span>
            <label htmlFor={`${id}-from`}>From</label>
            <input id={`${id}-from`} maxLength={30} value={from} onChange={(e) => setFrom(e.target.value)} placeholder="Your name" />
            <button className="btn" onClick={buy} disabled={!set.live}>
              {set.live ? <>Add the Christmas Gift Set {set.price != null && <span>{formatPrice(set.price)}</span>}</> : 'Coming soon'}
            </button>
            <ul className="xmas-dates">
              <li><b>15 Dec</b> Last day to order for courier delivery before Christmas, anywhere in South Africa</li>
              <li><b>23 Dec</b> Last day to order for East Rand hand delivery</li>
              <li><b>25, 26 Dec &amp; 1 Jan</b> Couriers closed</li>
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
