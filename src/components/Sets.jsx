import { useState } from 'react';
import { SCENTS, SETS, formatPrice, variantFor } from '../data/site.js';
import { useStore } from '../store.jsx';
import Reveal from './Reveal.jsx';
import Tilt from './Tilt.jsx';
import SetBuilder from './SetBuilder.jsx';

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

function SetPhoto({ set, scent }) {
  return (
    <div className="set-photo z1" style={{ '--accent': scent.accent }}>
      <img src={set.img} srcSet={`${set.img960} 960w, ${set.img} 1504w`} sizes="(max-width: 899px) 100vw, 50vw"
           alt={`${set.name}: ${set.desc.toLowerCase()}`} loading="lazy" />
      <span className="accent-light" />
    </div>
  );
}

export default function Sets() {
  const { scent, setScentId, add } = useStore();
  const [second, setSecond] = useState(SCENTS[5].id);
  const two = SCENTS.find((s) => s.id === second);
  const buy = (set, scents) => {
    const v = variantFor(set.id, scents[0].id, scents[1]?.id);
    add({
      key: `set:${set.id}:${scents.map((s) => s.id).join('+')}`, name: set.name,
      detail: scents.map((s) => s.name).join(' + '), price: v?.price ?? set.price, img: set.img960, variantId: v?.id ?? null,
    });
  };
  const [drive, duo, ...rest] = SETS;

  return (
    <section id="sets" className="sets">
      <header className="sec-head wrap">
        <Reveal as="h2">Sets, made up <em>for you.</em></Reveal>
        <Reveal as="p" delay={80} className="lede">Choose a scent once and every set below is made up in it.</Reveal>
      </header>
      <div className="wrap">
        <Picker value={scent.id} onChange={setScentId} label="Your scent" />
        <div className="set-feature">
          <Reveal>
            <Tilt className="set big" max={5}>
              <SetPhoto set={drive} scent={scent} />
              <div className="set-body z2">
                <span className="tag">Most chosen</span>
                <h3 className="serif">{drive.name}</h3>
                <p>{drive.desc}</p>
                <p className="chosen">In <b>{scent.name}</b></p>
                <button className="btn" onClick={() => buy(drive, [scent])} disabled={!drive.live}>{drive.live ? <>Add the set {drive.price != null && <span>{formatPrice(drive.price)}</span>}</> : 'Coming soon'}</button>
              </div>
            </Tilt>
          </Reveal>
          <Reveal delay={100}>
            <Tilt className="set big" max={5}>
              <SetPhoto set={duo} scent={two} />
              <div className="set-body z2">
                <span className="tag">For two cars</span>
                <h3 className="serif">{duo.name}</h3>
                <p>{duo.desc}</p>
                <div className="pair">
                  <p className="chosen"><b>{scent.name}</b> and</p>
                  <select value={second} onChange={(e) => setSecond(e.target.value)} aria-label="Second scent">
                    {SCENTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <button className="btn" onClick={() => buy(duo, [scent, two])} disabled={!duo.live}>{duo.live ? <>Add the duo {duo.price != null && <span>{formatPrice(duo.price)}</span>}</> : 'Coming soon'}</button>
              </div>
            </Tilt>
          </Reveal>
        </div>
        <ul className="set-row">
          {rest.map((set, i) => (
            <Reveal as="li" key={set.id} delay={i * 80}>
              <Tilt className="set small" max={7}>
                <SetPhoto set={set} scent={scent} />
                <div className="set-body z2">
                  <h3 className="serif">{set.name}</h3>
                  <p>{set.desc}</p>
                  {set.live
                    ? <button className="text-link light" onClick={() => buy(set, [scent])}>Add in {scent.name} {set.price != null && `· ${formatPrice(set.price)}`}</button>
                    : <span className="soon">Coming soon</span>}
                </div>
              </Tilt>
            </Reveal>
          ))}
        </ul>
        <SetBuilder />
      </div>
    </section>
  );
}
