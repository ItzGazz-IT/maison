import { useState } from 'react';
import { SCENTS, formatPrice } from '../data/site.js';
import { useStore } from '../store.jsx';
import Reveal from './Reveal.jsx';
import Tilt from './Tilt.jsx';

const FILTERS = [['all', 'All eight'], ['him', 'For him'], ['her', 'For her']];

export default function Collection() {
  const { add, setScentId } = useStore();
  const [f, setF] = useState('all');
  const list = SCENTS.filter((s) => f === 'all' || s.family === f);
  return (
    <section id="collection" className="collection">
      <header className="sec-head wrap">
        <Reveal as="h2">The collection</Reveal>
        <Reveal as="p" delay={80} className="lede">Eight fragrances, each made for a closed cabin, not a dressing table. Notes that open slowly and hold for weeks.</Reveal>
        <div className="filters" role="tablist" aria-label="Filter scents">
          {FILTERS.map(([id, label]) => (
            <button key={id} role="tab" aria-selected={f === id} className={f === id ? 'on' : ''} onClick={() => setF(id)}>{label}</button>
          ))}
        </div>
      </header>
      <ul className="grid wrap">
        {list.map((s, i) => (
          <Reveal as="li" key={s.id} delay={(i % 4) * 70} className="card" style={{ '--accent': s.accent }}>
            <Tilt className="card-tilt" max={10}>
              <div className="card-img z1">
                <img src={s.img} alt={`${s.name} diffuser`} loading="lazy" />
                <span className="card-tint" />
              </div>
              <div className="card-body z2">
                <span className="fam">{s.family === 'him' ? 'For him' : 'For her'}</span>
                <h3 className="serif">{s.name}</h3>
                <p>{s.notes.join(', ')}</p>
                <div className="card-foot">
                  <span className="price">{formatPrice(s.price)}</span>
                  <button className="quick" onClick={() => { setScentId(s.id); add({ key: `scent:${s.id}`, name: s.name, detail: '8 ml diffuser', price: s.price, img: s.img, variantId: s.variantId }); }}>
                    Add to bag
                  </button>
                </div>
              </div>
            </Tilt>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
