import { useState } from 'react';
import { DISCOVERY, PAIRS, SCENTS, bagItem, formatPrice, isPaused, scentById, setById } from '../data/site.js';
import { href } from '../router.js';
import { useStore } from '../store.jsx';
import Reveal from './Reveal.jsx';
import Tilt from './Tilt.jsx';

/*
  The catalogue's sets, gifts and offers as tiles. The shop, the fragrance pages and the home page all
  use these. The fragrance chosen anywhere on the site makes up the refill and the duo.
*/
export const GOLD = '#C9AA70';

export function Picker({ value, onChange, label }) {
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

function SetPhoto({ set, accent, to }) {
  const pic = (
    <>
      <img src={set.img} srcSet={`${set.img960} 960w, ${set.img} 1504w`} sizes="(max-width: 899px) 100vw, 50vw"
           alt={`${set.name}: ${set.desc}`} loading="lazy" />
      <span className="accent-light" />
    </>
  );
  return to
    ? <a className="set-photo z1" href={to} style={{ '--accent': accent }}>{pic}</a>
    : <div className="set-photo z1" style={{ '--accent': accent }}>{pic}</div>;
}

const Price = ({ set }) => (set.price != null ? <span>{formatPrice(set.price)}</span> : null);

/* The add button: "Coming soon" while the product is still a draft in Shopify. */
function Add({ set, onClick, children, big }) {
  if (!set.live) return <span className="soon">Coming soon</span>;
  return <button className={big ? 'btn' : 'text-link light'} onClick={onClick}>{children}</button>;
}

/* One tile: photograph, name, words, and whatever controls the product needs. */
function Tile({ set, accent = GOLD, big, tag, title, to, children, delay = 0 }) {
  return (
    <Reveal as="li" delay={delay}>
      <Tilt className={`set ${big ? 'big' : 'small'}`} max={big ? 5 : 7}>
        <SetPhoto set={set} accent={accent} to={to} />
        <div className="set-body z2">
          {tag && <span className="set-tag">{tag}</span>}
          <h3 className="serif">{title || set.name}</h3>
          {children}
        </div>
      </Tilt>
    </Reveal>
  );
}

export function CarKitTile({ big, delay }) {
  const { add } = useStore();
  const set = setById('carkit');
  return (
    <Tile set={set} big={big} delay={delay} tag={set.tag} accent={scentById('noir').accent}>
      <p>{set.desc}</p>
      <Add set={set} big={big} onClick={() => add(bagItem('carkit'))}>Add the kit {big ? <Price set={set} /> : `· ${formatPrice(set.price)}`}</Add>
    </Tile>
  );
}

/* The Christmas Gift Set as a tile; it stands in for the offers paused over Christmas. */
export function ChristmasTile({ big, delay }) {
  const set = setById('xmas');
  const to = `${href.home}#christmas`;
  return (
    <Tile set={set} big={big} delay={delay} tag="Christmas" to={to}>
      <p>{set.desc}</p>
      <a className={big ? 'btn' : 'text-link light'} href={to}>Choose your scents {big ? <Price set={set} /> : `· ${formatPrice(set.price)}`}</a>
    </Tile>
  );
}

export function DuoTile(props) {
  return isPaused('duo') ? <ChristmasTile big={props.big} delay={props.delay} /> : <DuoTileLive {...props} />;
}

function DuoTileLive({ big, delay, first }) {
  const store = useStore();
  const scent = scentById(first) || store.scent, add = store.add;
  const set = setById('duo');
  const [second, setSecond] = useState(PAIRS[scent.id][0]);
  return (
    <Tile set={set} big={big} delay={delay} tag={set.tag} accent={scentById(second).accent}>
      <p>{set.desc}</p>
      <div className="pair">
        <p className="chosen"><b>{scent.name}</b> and</p>
        <select value={second} onChange={(e) => setSecond(e.target.value)} aria-label="Second fragrance">
          {SCENTS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
      </div>
      <Add set={set} big={big} onClick={() => add(bagItem('duo', [scent.id, second]))}>Add the duo {big ? <Price set={set} /> : `· ${formatPrice(set.price)}`}</Add>
    </Tile>
  );
}

export function DiscoveryTile({ big, delay, edition: start }) {
  const { scent, add } = useStore();
  const set = setById('discovery');
  const [edition, setEdition] = useState(start || scent.family);
  const trio = DISCOVERY[edition].map(scentById);
  const name = edition === 'him' ? 'For Him' : 'For Her';
  return (
    <Tile set={set} big={big} delay={delay} accent={trio[1].accent}>
      {big && <p>{set.desc}</p>}
      <div className="edition" role="radiogroup" aria-label="Which Discovery Set">
        {[['him', 'For Him'], ['her', 'For Her']].map(([k, t]) => (
          <button key={k} role="radio" aria-checked={edition === k} className={edition === k ? 'on' : ''} onClick={() => setEdition(k)}>{t}</button>
        ))}
      </div>
      <p className="trio">{trio.map((x) => <a key={x.id} href={href.scent(x.id)} style={{ '--accent': x.accent }}>{x.name}</a>)}</p>
      <Add set={set} big={big} onClick={() => add(bagItem('discovery', edition))}>Add {name} {big ? <Price set={set} /> : `· ${formatPrice(set.price)}`}</Add>
    </Tile>
  );
}

export function SixTile({ big, delay }) {
  const { add } = useStore();
  const set = setById('six');
  return (
    <Tile set={set} big={big} delay={delay} title="The Complete Six">
      <p>{set.desc}</p>
      <Add set={set} big={big} onClick={() => add(bagItem('six'))}>Add all six {big ? <Price set={set} /> : `· ${formatPrice(set.price)}`}</Add>
    </Tile>
  );
}

export function RefillTile({ big, delay, id }) {
  const store = useStore();
  const scent = scentById(id) || store.scent;
  const set = setById('refill');
  return (
    <Tile set={set} big={big} delay={delay} accent={scent.accent} title={id ? `${scent.name} refill` : set.name}>
      <p>{set.desc}</p>
      {!id && (
        <select value={scent.id} onChange={(e) => store.setScentId(e.target.value)} aria-label="Refill fragrance">
          {SCENTS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
      )}
      <Add set={set} big={big} onClick={() => store.add(bagItem('refill', scent.id))}>Add {scent.name} refill {big ? <Price set={set} /> : `· ${formatPrice(set.price)}`}</Add>
    </Tile>
  );
}

export function NewCarTile({ big, delay }) {
  const { add } = useStore();
  const set = setById('newcar');
  return (
    <Tile set={set} big={big} delay={delay}>
      <p>{set.desc}</p>
      <Add set={set} big={big} onClick={() => add(bagItem('newcar'))}>Add the gift {big ? <Price set={set} /> : `· ${formatPrice(set.price)}`}</Add>
    </Tile>
  );
}

/* The Signature Gift Set has its own page, where the card is written. */
export function GiftTile({ big, delay }) {
  const set = setById('gift');
  return (
    <Tile set={set} big={big} delay={delay} tag="Write the card" to={href.gift}>
      <p>{set.desc}</p>
      <a className={big ? 'btn' : 'text-link light'} href={href.gift}>Write your message {big ? <Price set={set} /> : `· ${formatPrice(set.price)}`}</a>
    </Tile>
  );
}

/* Buy 2, get 1 free is built on its own cloth (SetBuilder); this tile points to it. */
export function OfferTile({ big, delay }) {
  if (isPaused('b2g1')) return <ChristmasTile big={big} delay={delay} />;
  const set = setById('b2g1');
  return (
    <Tile set={set} big={big} delay={delay} tag="Limited time" to={href.shop('sets')}>
      <p>{set.desc}</p>
      <a className={big ? 'btn' : 'text-link light'} href={href.shop('sets')}>Build yours {big ? <Price set={set} /> : `· ${formatPrice(set.price)}`}</a>
    </Tile>
  );
}
