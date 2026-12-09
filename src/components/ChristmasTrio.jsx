import { useState } from 'react';
import { SCENTS, bagItem, formatPrice, scentById, setById } from '../data/site.js';
import { useStore } from '../store.jsx';
import Reveal from './Reveal.jsx';

const asset = (name) => new URL(`../assets/${name}.webp`, import.meta.url).href;
const STAGE = asset('xmas-stage');
const STAGE600 = asset('xmas-stage-600');
const BOTTLE = Object.fromEntries(SCENTS.map((s) => [s.id, asset(`xmas-bottle-${s.id}`)]));
const SLOTS = ['First scent', 'Second scent'];
const MAXLEN = 90;

/*
  The Christmas Duo: pick two fragrances and watch them drop onto the cloth, write the note, add the
  set to the bag. The note's message goes on the order in Shopify.
*/
export default function ChristmasTrio({ id = 'christmas' }) {
  const { add } = useStore();
  const set = setById('xmas');
  const [picks, setPicks] = useState(['noir', 'rouge']);
  const [msg, setMsg] = useState('');
  const choose = (i, v) => setPicks((p) => p.map((x, k) => (k === i ? v : x)));
  const names = picks.map((p) => scentById(p).name);

  const buy = () => add(bagItem('xmas', picks, {
    key: `xmas:${[...picks].sort().join('+')}:${msg}`,
    ...(msg.trim() ? { note: `Christmas Duo note: “${msg.trim()}”` } : {}),
  }));

  return (
    <section id={id} className="xmas">
      <div className="wrap xmas-in">
        <div className="xmas-stage" aria-label={`The Christmas Duo: ${names.join(' and ')} on a black microfibre cloth, with a Christmas note`} role="img">
          <img className="xmas-bg" src={STAGE} srcSet={`${STAGE600} 600w, ${STAGE} 1200w`} sizes="(max-width: 899px) 100vw, 45vw" alt="" loading="lazy" />
          <span className="xmas-twinkle" aria-hidden="true" />
          {picks.map((p, i) => (
            <img key={`${i}-${p}`} className={`xmas-bottle s${i}`} src={BOTTLE[p]} alt="" style={{ '--accent': scentById(p).accent }} />
          ))}
        </div>
        <div className="xmas-copy">
          <Reveal as="span" className="set-tag">Christmas · Limited edition</Reveal>
          <Reveal as="h2" delay={40}>The Christmas <em>Duo</em></Reveal>
          <Reveal as="p" delay={80} className="lede">Two fragrances of your choice, a black microfibre cloth for the dashboard and a note in your words. The price of two diffusers: the cloth and the note are on us.</Reveal>
          <Reveal delay={140} className="gift-form xmas-form">
            {SLOTS.map((label, i) => (
              <div className="xmas-slot" key={label}>
                <label htmlFor={`xmas-${i}`}>{label}</label>
                <select id={`xmas-${i}`} value={picks[i]} onChange={(e) => choose(i, e.target.value)} style={{ '--accent': scentById(picks[i]).accent }}>
                  {SCENTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
            ))}
            <label htmlFor="xmas-msg">Your Christmas note</label>
            <textarea id="xmas-msg" rows={2} maxLength={MAXLEN} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Merry Christmas, enjoy the drive." />
            <span className="count">{msg.length}/{MAXLEN}</span>
            <button className="btn" onClick={buy} disabled={!set.live}>
              {set.live ? <>Add the Christmas Duo {set.price != null && <span>{formatPrice(set.price)}</span>}</> : 'Coming soon'}
            </button>
            <p className="xmas-note">Order by <b>15 December</b> for courier delivery in South Africa. East Rand hand delivery right up to Christmas.</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
