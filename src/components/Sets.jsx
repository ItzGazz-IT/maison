import { useState } from 'react';
import { SCENTS, SETS, formatPrice } from '../data/site.js';
import { useStore } from '../store.jsx';
import Reveal from './Reveal.jsx';

function Picker({ value, onChange, label }) {
  return (
    <div className="picker" role="radiogroup" aria-label={label}>
      {SCENTS.map((s) => (
        <button key={s.id} role="radio" aria-checked={value === s.id} className={value === s.id ? 'on' : ''}
                style={{ '--accent': s.accent }} onClick={() => onChange(s.id)} title={s.name}>
          <img src={s.img} alt="" loading="lazy" /><span>{s.name}</span>
        </button>
      ))}
    </div>
  );
}

export default function Sets() {
  const { scent, setScentId, add } = useStore();
  const [second, setSecond] = useState(SCENTS[5].id);
  const two = SCENTS.find((s) => s.id === second);
  const buy = (set, scents) => add({
    key: `set:${set.id}:${scents.map((s) => s.id).join('+')}`, name: set.name,
    detail: scents.map((s) => s.name).join(' + '), price: set.price, img: scents[0].img, variantId: set.variantId,
  });
  const [drive, duo, ...rest] = SETS;

  return (
    <section id="sets" className="sets">
      <header className="sec-head wrap">
        <Reveal as="h2">Sets, made up for you</Reveal>
        <Reveal as="p" delay={80} className="lede">Choose a scent once and every set below follows it.</Reveal>
      </header>
      <div className="wrap">
        <Picker value={scent.id} onChange={setScentId} label="Your scent" />
        <div className="set-feature">
          <Reveal className="set big" style={{ '--accent': scent.accent }}>
            <div className="collage one"><img src={scent.bg} alt="" className="blur" /><img src={scent.img} alt={`${drive.name} in ${scent.name}`} /></div>
            <div className="set-body">
              <h3 className="serif">{drive.name}</h3>
              <p>{drive.desc}</p>
              <p className="chosen">In <b>{scent.name}</b></p>
              <button className="btn" onClick={() => buy(drive, [scent])}>Add the set {drive.price != null && <span>{formatPrice(drive.price)}</span>}</button>
            </div>
          </Reveal>
          <Reveal className="set big" delay={100} style={{ '--accent': two.accent }}>
            <div className="collage two"><img src={scent.img} alt={scent.name} /><img src={two.img} alt={two.name} /></div>
            <div className="set-body">
              <h3 className="serif">{duo.name}</h3>
              <p>{duo.desc}</p>
              <p className="chosen"><b>{scent.name}</b> and</p>
              <select value={second} onChange={(e) => setSecond(e.target.value)} aria-label="Second scent">
                {SCENTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <button className="btn" onClick={() => buy(duo, [scent, two])}>Add the duo</button>
            </div>
          </Reveal>
        </div>
        <ul className="set-row">
          {rest.map((set, i) => (
            <Reveal as="li" key={set.id} delay={i * 80} className="set small">
              <div>
                <h3 className="serif">{set.name}</h3>
                <p>{set.desc}</p>
              </div>
              <button className="text-link" onClick={() => buy(set, [scent])}>Add in {scent.name} {set.price != null && `· ${formatPrice(set.price)}`}</button>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
