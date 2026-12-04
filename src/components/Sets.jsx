import { useState } from 'react';
import { DISCOVERY, SCENTS, bagItem, formatPrice, scentById, setById } from '../data/site.js';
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

function SetPhoto({ set, accent }) {
  return (
    <div className="set-photo z1" style={{ '--accent': accent }}>
      <img src={set.img} srcSet={`${set.img960} 960w, ${set.img} 1504w`} sizes="(max-width: 899px) 100vw, 50vw"
           alt={`${set.name}: ${set.desc}`} loading="lazy" />
      <span className="accent-light" />
    </div>
  );
}

const GOLD = '#C9AA70';
const Price = ({ set }) => (set.price != null ? <span>{formatPrice(set.price)}</span> : null);
/* The add button: "Coming soon" while the product is still a draft in Shopify. */
function Add({ set, onClick, children, className = 'btn' }) {
  if (!set.live) return <span className="soon">Coming soon</span>;
  return <button className={className} onClick={onClick}>{children}</button>;
}

/* The catalogue's sets and offers. The fragrance picked here (or anywhere on the page) makes up the refill and the duo. */
export default function Sets() {
  const { scent, setScentId, add } = useStore();
  const [second, setSecond] = useState('rouge');
  const [edition, setEdition] = useState(scent.family);
  const two = scentById(second);
  const [carkit, duo, discovery, six, refill, newcar] = ['carkit', 'duo', 'discovery', 'six', 'refill', 'newcar'].map(setById);
  const trio = DISCOVERY[edition].map(scentById);

  return (
    <section id="sets" className="sets">
      <header className="sec-head wrap">
        <Reveal as="h2">Sets, made up <em>for you.</em></Reveal>
        <Reveal as="p" delay={80} className="lede">Choose a fragrance once and the refill and duo below are made up in it. The signature sets carry NOIR 01.</Reveal>
      </header>
      <div className="wrap">
        <Picker value={scent.id} onChange={setScentId} label="Your fragrance" />
        <div className="set-feature">
          <Reveal>
            <Tilt className="set big" max={5}>
              <SetPhoto set={carkit} accent={scentById('noir').accent} />
              <div className="set-body z2">
                <span className="tag">{carkit.tag}</span>
                <h3 className="serif">{carkit.name}</h3>
                <p>{carkit.desc}</p>
                <Add set={carkit} onClick={() => add(bagItem('carkit'))}>Add the kit <Price set={carkit} /></Add>
              </div>
            </Tilt>
          </Reveal>
          <Reveal delay={100}>
            <Tilt className="set big" max={5}>
              <SetPhoto set={duo} accent={two.accent} />
              <div className="set-body z2">
                <span className="tag">{duo.tag}</span>
                <h3 className="serif">{duo.name}</h3>
                <p>{duo.desc}</p>
                <div className="pair">
                  <p className="chosen"><b>{scent.name}</b> and</p>
                  <select value={second} onChange={(e) => setSecond(e.target.value)} aria-label="Second fragrance">
                    {SCENTS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                  </select>
                </div>
                <Add set={duo} onClick={() => add(bagItem('duo', [scent.id, second]))}>Add the duo <Price set={duo} /></Add>
              </div>
            </Tilt>
          </Reveal>
        </div>
        <ul className="set-row">
          <Reveal as="li">
            <Tilt className="set small" max={7}>
              <SetPhoto set={discovery} accent={trio[1].accent} />
              <div className="set-body z2">
                <h3 className="serif">{discovery.name}</h3>
                <div className="edition" role="radiogroup" aria-label="Which Discovery Set">
                  {[['him', 'For Him'], ['her', 'For Her']].map(([k, t]) => (
                    <button key={k} role="radio" aria-checked={edition === k} className={edition === k ? 'on' : ''} onClick={() => setEdition(k)}>{t}</button>
                  ))}
                </div>
                <p className="trio">{trio.map((x) => <span key={x.id} style={{ '--accent': x.accent }}>{x.name}</span>)}</p>
                <Add set={discovery} className="text-link light" onClick={() => add(bagItem('discovery', edition))}>Add {edition === 'him' ? 'For Him' : 'For Her'} · {formatPrice(discovery.price)}</Add>
              </div>
            </Tilt>
          </Reveal>
          <Reveal as="li" delay={80}>
            <Tilt className="set small" max={7}>
              <SetPhoto set={six} accent={GOLD} />
              <div className="set-body z2">
                <h3 className="serif">The Complete Six</h3>
                <p>{six.desc}</p>
                <Add set={six} className="text-link light" onClick={() => add(bagItem('six'))}>Add all six · {formatPrice(six.price)}</Add>
              </div>
            </Tilt>
          </Reveal>
          <Reveal as="li" delay={160}>
            <Tilt className="set small" max={7}>
              <SetPhoto set={refill} accent={scent.accent} />
              <div className="set-body z2">
                <h3 className="serif">{refill.name}</h3>
                <p>{refill.desc}</p>
                <Add set={refill} className="text-link light" onClick={() => add(bagItem('refill', scent.id))}>Add {scent.name} refill · {formatPrice(refill.price)}</Add>
              </div>
            </Tilt>
          </Reveal>
          <Reveal as="li" delay={240}>
            <Tilt className="set small" max={7}>
              <SetPhoto set={newcar} accent={GOLD} />
              <div className="set-body z2">
                <h3 className="serif">{newcar.name}</h3>
                <p>{newcar.desc}</p>
                <Add set={newcar} className="text-link light" onClick={() => add(bagItem('newcar'))}>Add the gift · {formatPrice(newcar.price)}</Add>
              </div>
            </Tilt>
          </Reveal>
        </ul>
        <SetBuilder />
      </div>
    </section>
  );
}
