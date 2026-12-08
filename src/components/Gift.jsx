import { useRef, useState } from 'react';
import { bagItem, formatPrice, scentById, setById } from '../data/site.js';
import { useStore } from '../store.jsx';
import Reveal from './Reveal.jsx';
import Logo from './Logo.jsx';

const TABLE = new URL('../assets/set-gift-table.webp', import.meta.url).href;
const TABLE960 = new URL('../assets/set-gift-table-960.webp', import.meta.url).href;
const MAXLEN = 90;

/* Write the gift note and watch it appear in gold on the card, lying beside the set. */
export default function Gift() {
  const { add } = useStore();
  const gift = setById('gift');
  const scent = scentById(gift.scent);          // the Signature Gift Set is NOIR 01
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
  const buy = () => add(bagItem('gift', null, {
    key: `gift:${msg}:${from}`,
    detail: `${scent.name} · card: “${shown}”${from ? ` from ${from}` : ''}`,
    note: `Signature Gift Set card: “${shown}”${from ? ` from ${from}` : ''}`,   // goes on the order in Shopify
  }));

  return (
    <section id="gift" className="gift">
      <div className="wrap gift-in">
        <div className="gift-copy">
          <Reveal as="h1">Giving it?<br /><em>Write the note.</em></Reveal>
          <Reveal as="p" delay={80} className="lede">The Signature Gift Set: {scent.name} in a gift box with gold ribbon, and an ivory scent card for your message. Type your words and see them on it.</Reveal>
          <Reveal delay={140} className="gift-form">
            <label htmlFor="gift-msg">Your message</label>
            <textarea id="gift-msg" rows={3} maxLength={MAXLEN} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="For the drive." />
            <span className="count">{msg.length}/{MAXLEN}</span>
            <label htmlFor="gift-from">From</label>
            <input id="gift-from" maxLength={30} value={from} onChange={(e) => setFrom(e.target.value)} placeholder="Your name" />
            <button className="btn" onClick={buy} disabled={!gift.live}>{gift.live ? <>Add the Signature Gift Set {gift.price != null && <span>{formatPrice(gift.price)}</span>}</> : 'Gift Set coming soon'}</button>
          </Reveal>
        </div>
        <div className="gift-stage" onPointerMove={tilt} onPointerLeave={() => { card.current?.style.setProperty('--tx', 0); card.current?.style.setProperty('--ty', 0); }}>
          <img src={TABLE} srcSet={`${TABLE960} 960w, ${TABLE} 1504w`} sizes="(max-width: 899px) 100vw, 55vw" alt="The Signature Gift Set: a NOIR 01 diffuser on a black cloth" loading="lazy" />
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
