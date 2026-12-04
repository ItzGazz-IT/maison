import { useRef, useState } from 'react';
import { SETS, formatPrice, variantFor } from '../data/site.js';
import { useStore } from '../store.jsx';
import Reveal from './Reveal.jsx';
import Logo from './Logo.jsx';
import ScentSwitch from './ScentSwitch.jsx';

const TABLE = new URL('../assets/set-gift-table.webp', import.meta.url).href;
const TABLE960 = new URL('../assets/set-gift-table-960.webp', import.meta.url).href;
const MAXLEN = 90;

/* Write the gift note and watch it appear in gold on the card, lying beside the set. */
export default function Gift() {
  const { scent, add } = useStore();
  const gift = SETS.find((s) => s.id === 'gift');
  const [msg, setMsg] = useState('');
  const [from, setFrom] = useState('');
  const card = useRef(null);
  const shown = msg.trim() ? msg : 'For the drive.';

  const tilt = (e) => {
    if (e.pointerType === 'touch' || !card.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    card.current.style.setProperty('--tx', ((e.clientX - r.left) / r.width - .5).toFixed(3));
    card.current.style.setProperty('--ty', ((e.clientY - r.top) / r.height - .5).toFixed(3));
  };
  const v = variantFor('gift', scent.id);
  const buy = () => add({
    key: `set:gift:${scent.id}:${msg}:${from}`, name: gift.name,
    detail: `${scent.name} · note: “${shown}”${from ? ` from ${from}` : ''}`, price: v?.price ?? gift.price, img: gift.img960, variantId: v?.id ?? null,
    note: `Gift card (${scent.name}): “${shown}”${from ? ` from ${from}` : ''}`,   // goes on the order in Shopify
  });

  return (
    <section id="gift" className="gift">
      <div className="wrap gift-in">
        <div className="gift-copy">
          <Reveal as="h2">Giving it?<br /><em>Write the note.</em></Reveal>
          <Reveal as="p" delay={80} className="lede">Every Gift Set comes with a card. Type your words and see them on it.</Reveal>
          <Reveal delay={140} className="gift-form">
            <label htmlFor="gift-msg">Your message</label>
            <textarea id="gift-msg" rows={3} maxLength={MAXLEN} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="For the drive." />
            <span className="count">{msg.length}/{MAXLEN}</span>
            <label htmlFor="gift-from">From</label>
            <input id="gift-from" maxLength={30} value={from} onChange={(e) => setFrom(e.target.value)} placeholder="Your name" />
            <ScentSwitch label="Gift Set in" />
            <button className="btn" onClick={buy} disabled={!gift.live}>{gift.live ? <>Add the Gift Set in {scent.name} {gift.price != null && <span>{formatPrice(gift.price)}</span>}</> : 'Gift Set coming soon'}</button>
          </Reveal>
        </div>
        <div className="gift-stage" onPointerMove={tilt} onPointerLeave={() => { card.current?.style.setProperty('--tx', 0); card.current?.style.setProperty('--ty', 0); }}>
          <img src={TABLE} srcSet={`${TABLE960} 960w, ${TABLE} 1504w`} sizes="(max-width: 899px) 100vw, 55vw" alt="The Gift Set: two diffusers on a black cloth" loading="lazy" />
          <div className="gift-card" ref={card} aria-label={`Your card reads: ${shown}${from ? `, from ${from}` : ''}`} role="img">
            <div className="gift-face">
              <Logo variant="mark" className="gift-crest" title="" />
              <p className="gift-msg">
                {[...shown].map((ch, i) => <span key={`${i}-${ch}`} style={{ '--i': i % 12 }}>{ch}</span>)}
              </p>
              {from && <p className="gift-from">— {from}</p>}
              <span className="gift-word">MAISON D’OR · <em>{scent.name}</em></span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
