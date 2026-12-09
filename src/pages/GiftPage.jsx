import Gift from '../components/Gift.jsx';
import ChristmasTrio from '../components/ChristmasTrio.jsx';
import Reveal from '../components/Reveal.jsx';
import { CarKitTile, DiscoveryTile, NewCarTile } from '../components/Sets.jsx';
import { href } from '../router.js';

/* The Signature Gift Set, with its card written live, and the other gifts below it. */
export default function GiftPage() {
  return (
    <div className="gift-page">
      <ChristmasTrio id="christmas-gift" />
      <Gift />
      <section className="shop-block">
        <header className="wrap shop-block-head">
          <Reveal as="h2">More <em>to give</em></Reveal>
          <Reveal as="p" delay={80} className="lede">For a new car, a first drive, or someone who already has a favourite.</Reveal>
        </header>
        <div className="wrap">
          <ul className="set-row three">
            <CarKitTile />
            <NewCarTile delay={80} />
            <DiscoveryTile delay={160} />
          </ul>
          <p className="swipe-hint" aria-hidden="true">Swipe for more →</p>
          <p className="sec-more"><a className="text-link light" href={href.shop()}>Back to the shop</a></p>
        </div>
      </section>
    </div>
  );
}
