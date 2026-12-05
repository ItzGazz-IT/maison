import Reveal from './Reveal.jsx';
import { DiscoveryTile, GiftTile, OfferTile } from './Sets.jsx';
import { href } from '../router.js';

/* On the home page, three of the sets and gifts; the shop has the rest. */
export default function SetsTeaser() {
  return (
    <section id="sets" className="sets">
      <header className="sec-head wrap">
        <Reveal as="h2">Sets, gifts <em>and offers.</em></Reveal>
        <Reveal as="p" delay={80} className="lede">Try three, give one with a written card, or take a third free. The shop has every set, gift and refill.</Reveal>
      </header>
      <div className="wrap">
        <ul className="set-row three">
          <DiscoveryTile />
          <GiftTile delay={80} />
          <OfferTile delay={160} />
        </ul>
          <p className="swipe-hint" aria-hidden="true">Swipe for more →</p>
        <p className="sec-more"><a className="btn" href={href.shop()}>Visit the shop</a></p>
      </div>
    </section>
  );
}
