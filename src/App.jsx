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
import Story from './components/Story.jsx';
import Footer from './components/Footer.jsx';
import ScrollBottle from './components/ScrollBottle.jsx';
import BagDrawer from './components/BagDrawer.jsx';
import Shop from './pages/Shop.jsx';
import ScentPage from './pages/ScentPage.jsx';
import GiftPage from './pages/GiftPage.jsx';
import CarePage from './pages/CarePage.jsx';

const BRAND = 'Maison d’Or Fragrances';
const titleFor = ({ page, param }) => ({
  home: `${BRAND} · A scent for the drive`,
  shop: `Shop · ${BRAND}`,
  scent: `${scentById(param)?.name || 'Fragrance'} · ${BRAND}`,
  gift: `Signature Gift Set · ${BRAND}`,
  care: `Care guide · ${BRAND}`,
}[page]);

function Home() {
  return (
    <>
      <Hero />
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
  if (route.page === 'scent') return <ScentPage id={route.param} />;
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
    document.title = titleFor(route);
    if (first.current) { first.current = false; if (route.anchor) setTimeout(() => scrollToId(route.anchor), 400); return; }
    setSweep((n) => n + 1);
    if (route.anchor) setTimeout(() => scrollToId(route.anchor), 120);
    else scrollToTop();
  }, [view]);   // eslint-disable-line react-hooks/exhaustive-deps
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
    </StoreProvider>
  );
}
