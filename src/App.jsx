import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { StoreProvider } from './store.jsx';
import { useRoute } from './router.js';
import { scentById } from './data/site.js';
import { scrollToId, scrollToTop, useSmoothScroll } from './hooks/useSmoothScroll.js';
import AmbientField from './components/AmbientField.jsx';
import Nav from './components/Nav.jsx';
import Hero from './components/Hero.jsx';
import Collection from './components/Collection.jsx';
import Finder from './components/Finder.jsx';
import Anatomy from './components/Anatomy.jsx';
import Ambience from './components/Ambience.jsx';
import SetsTeaser from './components/SetsTeaser.jsx';
import ChristmasTrio from './components/ChristmasTrio.jsx';
import ChristmasPopup from './components/ChristmasPopup.jsx';
import Story from './components/Story.jsx';
import Footer from './components/Footer.jsx';
import ScrollBottle from './components/ScrollBottle.jsx';
import BagDrawer from './components/BagDrawer.jsx';
import Shop from './pages/Shop.jsx';
import ScentPage from './pages/ScentPage.jsx';
import GiftPage from './pages/GiftPage.jsx';
import CarePage from './pages/CarePage.jsx';

import { applyMeta } from './seo.js';
import { href } from './router.js';

function NotFound() {
  return (
    <section className="missing">
      <div className="wrap">
        <p className="eyebrow">Page not found</p>
        <h1>This road<br /><em>doesn’t go anywhere.</em></h1>
        <p className="lede">The page may have moved. The six fragrances, the sets and the gifts are all in the shop.</p>
        <p className="sec-more"><a className="btn" href={href.shop()}>Visit the shop</a> <a className="text-link light" href={href.home}>Back to the start</a></p>
      </div>
    </section>
  );
}

function Home() {
  return (
    <>
      <Hero />
      <ChristmasTrio />
      <Collection />
      <Finder />
      <Anatomy />
      <SetsTeaser />
      <Story />
    </>
  );
}

function Page({ route }) {
  if (route.page === 'shop') return <Shop param={route.param} />;
  if (route.page === 'scent') return scentById(route.param) ? <ScentPage id={route.param} /> : <NotFound />;
  if (route.page === 'missing') return <NotFound />;
  if (route.page === 'gift') return <GiftPage />;
  if (route.page === 'care') return <CarePage />;
  return <Home />;
}

export default function App() {
  useSmoothScroll();
  const route = useRoute();
  const view = route.page === 'scent' ? `scent/${route.param}` : route.page;   // a new view: another page, or another fragrance
  const [sweep, setSweep] = useState(0);
  const first = useRef(true);

  // a new page starts at the top, behind a gold sweep; a home section (#finder) is scrolled to once it exists
  useLayoutEffect(() => {
    if (first.current) { first.current = false; if (route.anchor) setTimeout(() => scrollToId(route.anchor), 400); return; }
    setSweep((n) => n + 1);
    if (route.anchor) setTimeout(() => scrollToId(route.anchor), 120);
    else scrollToTop();
  }, [view]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { applyMeta(route.page !== 'scent' || scentById(route.param) ? route : { page: 'missing' }); }, [route.page, route.param]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (route.page === 'home' && route.anchor && view === 'home') scrollToId(route.anchor); }, [route.anchor]);   // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <StoreProvider>
      <AmbientField />
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); const m = document.getElementById('main'); m?.setAttribute('tabindex', '-1'); m?.focus(); }}>Skip to the content</a>
      <Nav page={route.page} />
      <main id="main" key={view} className={`view view-${route.page}`}>
        <Page route={route} />
      </main>
      {sweep > 0 && <div className="sweep" key={sweep} aria-hidden="true" />}
      <Footer />
      <ScrollBottle />
      <Ambience />
      <BagDrawer />
      <ChristmasPopup page={view} />
    </StoreProvider>
  );
}
