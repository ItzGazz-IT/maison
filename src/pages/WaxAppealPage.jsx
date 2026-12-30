import Reveal from '../components/Reveal.jsx';
import { WAX, WAX_COLLECTIONS, WAX_COUNT, waxOrder } from '../data/wax.js';

const STEPS = [
  ['Choose a shape', 'Place one or two melts in the dish of a wax melt burner. A rose, a star or a little bear is plenty for a room.'],
  ['Add a little heat', 'Light a tealight beneath the dish. The wax softens slowly and the scent fills the room within about fifteen minutes.'],
  ['Let it set, enjoy it again', 'Blow out the tealight and let the wax set. Warm it again another evening, until the scent fades.'],
];

/* Wax Appeal by Heather: hand-poured wax melts in four collections, ordered on WhatsApp. */
export default function WaxAppealPage() {
  return (
    <div className="wax-page">
      <section className="wax-hero">
        <img className="wax-hero-img" src={WAX.hero} srcSet={`${WAX.hero960} 960w, ${WAX.hero} 1800w`} sizes="100vw"
          alt="Heather’s ceramic wax burner glowing with a tealight, a pool of rose-pink wax in its dish, with rose, heart, star, shell and bow wax melts around it" />
        <div className="wax-hero-shade" aria-hidden="true" />
        <div className="wrap wax-hero-in">
          <img className="wax-badge" src={WAX.logo} alt="Wax Appeal by Heather, hand-poured wax melts" width="140" height="140" />
          <p className="eyebrow">A new addition to the house</p>
          <h1>Wax Appeal<br /><em>by Heather.</em></h1>
          <p className="lede">Hand-poured wax melts in {WAX_COUNT} signature scents and four collections. Each one is moulded in the shape of its scent: roses, berries, little clouds and stars.</p>
          <div className="wax-ctas">
            <a className="btn" href="#collections">Explore the collections</a>
            <a className="text-link light" href={waxOrder()}>Order on WhatsApp</a>
          </div>
        </div>
      </section>

      <section className="wax-facts wrap" aria-label="At a glance">
        <Reveal><b>{WAX_COUNT}</b><span>signature scents</span></Reveal>
        <Reveal delay={80}><b>4</b><span>collections</span></Reveal>
        <Reveal delay={160}><b>By hand</b><span>poured in small batches by Heather</span></Reveal>
      </section>

      <div id="collections">
        {WAX_COLLECTIONS.map((c, i) => (
          <section key={c.id} className={`wax-col ${i % 2 ? 'flip' : ''}`} id={`wax-${c.id}`}>
            <div className="wrap wax-col-in">
              <Reveal className="wax-col-img">
                <img src={c.img} srcSet={`${c.img800} 800w, ${c.img} 1600w`} sizes="(max-width: 899px) 100vw, 55vw"
                  alt={`${c.name}: ${c.scents.map((s) => s.shape.toLowerCase()).join(', ')} wax melts`} loading="lazy" />
              </Reveal>
              <div className="wax-col-copy">
                <Reveal as="p" className="eyebrow">Collection {String(i + 1).padStart(2, '0')}</Reveal>
                <Reveal as="h2" delay={60}>{c.name.replace(' Collection', '')} <em>Collection</em></Reveal>
                <Reveal as="p" delay={120} className="lede">{c.line}</Reveal>
                <ul className="wax-scents">
                  {c.scents.map((s, j) => (
                    <Reveal as="li" key={s.id} delay={160 + j * 60}>
                      <img src={s.img} alt="" width="64" height="64" loading="lazy" />
                      <div>
                        <h3 className="serif">{s.name}</h3>
                        <p>{s.scent} · shaped as {s.shape.toLowerCase()}</p>
                      </div>
                      <a className="wax-order" href={waxOrder(s.name)} aria-label={`Order ${s.name} on WhatsApp`}>Order</a>
                    </Reveal>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        ))}
      </div>

      <section className="wax-ritual">
        <div className="wrap">
          <header className="shop-block-head">
            <Reveal as="h2">The <em>ritual</em></Reveal>
            <Reveal as="p" delay={80} className="lede">Three steps, one tealight, and the whole room changes mood.</Reveal>
          </header>
          <ol className="tips">
            {STEPS.map(([t, d], i) => (
              <Reveal as="li" key={t} delay={i * 80}>
                <i>{String(i + 1).padStart(2, '0')}</i>
                <h3 className="serif">{t}</h3>
                <p>{d}</p>
              </Reveal>
            ))}
          </ol>
          <p className="wax-safety">Scented wax melts are not edible. For use in a suitable wax melt burner. Never leave a lit tealight unattended, and keep melts and burners away from children and pets.</p>
        </div>
      </section>

      <section className="wax-close">
        <div className="wrap">
          <Reveal><img className="wax-badge sm" src={WAX.logo} alt="" width="96" height="96" /></Reveal>
          <Reveal as="h2" delay={60}>A little heat. <em>A lot of personality.</em></Reveal>
          <Reveal as="p" delay={120} className="lede">Tell Heather which scents you’d like and she’ll arrange your order and delivery.</Reveal>
          <Reveal delay={180} className="sec-more"><a className="btn" href={waxOrder()}>Order on WhatsApp</a></Reveal>
        </div>
      </section>
    </div>
  );
}
