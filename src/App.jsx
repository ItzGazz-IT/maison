import { StoreProvider } from './store.jsx';
import { useSmoothScroll } from './hooks/useSmoothScroll.js';
import AmbientField from './components/AmbientField.jsx';
import Nav from './components/Nav.jsx';
import Hero from './components/Hero.jsx';
import Collection from './components/Collection.jsx';
import Finder from './components/Finder.jsx';
import Anatomy from './components/Anatomy.jsx';
import Gift from './components/Gift.jsx';
import Lasts from './components/Lasts.jsx';
import Ambience from './components/Ambience.jsx';
import Sets from './components/Sets.jsx';
import Ritual from './components/Ritual.jsx';
import Story from './components/Story.jsx';
import Footer from './components/Footer.jsx';
import ScrollBottle from './components/ScrollBottle.jsx';
import BagDrawer from './components/BagDrawer.jsx';

export default function App() {
  useSmoothScroll();
  return (
    <StoreProvider>
      <AmbientField />
      <a className="skip" href="#collection">Skip to the collection</a>
      <Nav />
      <main>
        <Hero />
        <Collection />
        <Finder />
        <Anatomy />
        <Sets />
        <Gift />
        <Lasts />
        <Ritual />
        <Story />
      </main>
      <Footer />
      <ScrollBottle />
      <Ambience />
      <BagDrawer />
    </StoreProvider>
  );
}
