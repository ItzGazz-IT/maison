import { useEffect, useRef, useState } from 'react';
import { FREE_DELIVERY, SCENTS, bagItem, formatPrice, formatRand, setById } from '../data/site.js';
import { href, replacePath } from '../router.js';
import { applyMeta } from '../seo.js';
import { useStore } from '../store.jsx';
import { scrollToId } from '../hooks/useSmoothScroll.js';
import Reveal from '../components/Reveal.jsx';
import { ScentGrid } from '../components/Collection.jsx';
import SetBuilder from '../components/SetBuilder.jsx';
import { CarKitTile, DiscoveryTile, DuoTile, GiftTile, NewCarTile, SixTile } from '../components/Sets.jsx';

const FILTERS = [['all', 'Everything'], ['fragrances', 'Fragrances'], ['sets', 'Sets & offers'], ['gifts', 'Gifts'], ['refills', 'Refills']];
const FAMILY = [['all', 'All six'], ['him', 'For him'], ['her', 'For her']];

/* An 8 ml refill in each fragrance, side by side: the refill bottle, lit in the scent's colour. */
function Refills() {
  const { add, scent } = useStore();
  const refill = setById('refill');
  return (
    <ul className="refills">
      {SCENTS.map((s, i) => (
        <Reveal as="li" key={s.id} delay={i * 60} className={scent.id === s.id ? 'mine' : ''} style={{ '--accent': s.accent }}>
          <a href={href.scent(s.id)} className="rf-img" aria-label={`About ${s.name}`}><img src={refill.img960} alt={`${s.name} 8 ml refill`} loading="lazy" /><span /></a>
          <b className="serif">{s.name}</b>
          <small>8 ml refill · {formatPrice(refill.price)}</small>
          {refill.live ? <button className="quick" onClick={() => add(bagItem('refill', s.id))}>Add refill</button> : <span className="soon">Coming soon</span>}
        </Reveal>
      ))}
    </ul>
  );
}

function Block({ id, title, lede, children }) {
  return (
    <section className="shop-block" id={`shop-${id}`}>
      <header className="wrap shop-block-head">
        <Reveal as="h2">{title}</Reveal>
        {lede && <Reveal as="p" delay={80} className="lede">{lede}</Reveal>}
      </header>
      {children}
    </section>
  );
}

export default function Shop({ param }) {
  const start = param === 'him' || param === 'her' ? 'fragrances' : FILTERS.some(([k]) => k === param) ? param : 'all';
  const [f, setF] = useState(start);
  const [family, setFamily] = useState(param === 'him' || param === 'her' ? param : 'all');
  const bar = useRef(null);
  useEffect(() => { setF(start); if (param === 'him' || param === 'her') setFamily(param); }, [param]);   // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (k) => {
    setF(k);
    replacePath(href.shop(k));
    applyMeta({ page: 'shop', param: k });
    if (bar.current && bar.current.getBoundingClientRect().top < 80) scrollToId('shop-list');
  };
  const show = (k) => f === 'all' || f === k;
  const six = setById('six');

  return (
    <div className="shop-page">
      <section className="shop-hero">
        <img src={six.img} srcSet={`${six.img960} 960w, ${six.img} 1504w`} sizes="100vw" alt="" />
        <span className="shop-shade" />
        <div className="wrap shop-hero-in">
          <p className="eyebrow">Maison d’Or · the shop</p>
          <h1>Six fragrances,<br /><em>every way to give them.</em></h1>
          <p className="lede">Car diffusers, sets, gifts and refills. Everything is 8 ml of fragrance in glass, with a wooden cap and cord. Free delivery in South Africa over {formatRand(FREE_DELIVERY)}.</p>
        </div>
      </section>

      <div className="shop-bar" ref={bar} id="shop-list">
        <div className="wrap shop-bar-in">
          <div className="filters" role="tablist" aria-label="Show">
            {FILTERS.map(([k, t]) => (
              <button key={k} role="tab" aria-selected={f === k} className={f === k ? 'on' : ''} onClick={() => choose(k)}>{t}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="shop-list" key={f}>
        {show('fragrances') && (
          <Block id="fragrances" title={<>The <em>fragrances</em></>} lede="Each with its own drive. Open one to step inside it.">
            <div className="wrap"><div className="filters sub" role="tablist" aria-label="For">
              {FAMILY.map(([k, t]) => (
                <button key={k} role="tab" aria-selected={family === k} className={family === k ? 'on' : ''} onClick={() => setFamily(k)}>{t}</button>
              ))}
            </div></div>
            <ScentGrid family={family} />
          </Block>
        )}
        {show('sets') && (
          <Block id="sets" title={<>Sets <em>& offers</em></>} lede="Two, three or all six, made up in the fragrances you choose.">
            <div className="wrap">
              <ul className="set-row three">
                <DuoTile />
                <DiscoveryTile delay={80} />
                <SixTile delay={160} />
              </ul>
              <div id="build"><SetBuilder /></div>
            </div>
          </Block>
        )}
        {show('gifts') && (
          <Block id="gifts" title={<>For <em>giving</em></>} lede="Boxed in black with gold ribbon, ready to hand over.">
            <div className="wrap">
              <ul className="set-row three">
                <GiftTile />
                <CarKitTile delay={80} />
                <NewCarTile delay={160} />
              </ul>
            </div>
          </Block>
        )}
        {show('refills') && (
          <Block id="refills" title={<>Refills</>} lede="8 ml of fragrance oil to top up your diffuser. Keep each diffuser to one scent.">
            <div className="wrap"><Refills /></div>
          </Block>
        )}
      </div>
    </div>
  );
}
