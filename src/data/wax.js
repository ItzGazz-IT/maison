import { CONTACT } from './site.js';

/*
  Wax Appeal by Heather: hand-poured wax melts, a new addition to the house.
  Four collections from Heather's signature fragrance catalogue. Each melt is moulded in a shape that
  matches its scent (roses for Rose Romance, stars for Lemon Stardust). Orders go through WhatsApp.
*/
const img = (name) => new URL(`../assets/${name}.webp`, import.meta.url).href;
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const WAX = {
  name: 'Wax Appeal by Heather',
  tagline: 'A little heat. A lot of personality.',
  logo: img('wax-appeal-logo'),
  hero: img('wax-hero'), hero960: img('wax-hero-960'),
  // 8-second loop: the tealight flickers, the wax pool shimmers, scent rises (public/media, like the home page)
  loop: { video: '/media/wax-plate', mobile: '/media/wax-m' },
};

/* The melts that float up through the opening, one of each collection's shapes. */
export const WAX_FLOAT = ['rose-romance', 'cherry-kiss', 'lemon-stardust', 'strawberry-bliss', 'candy-clouds', 'ocean-escape',
  'midnight-jasmine', 'bear-y-sweet', 'pure-elegance', 'blueberry-burst'].map((id) => img(`wax-melt-${id}`));

const RAW = [
  ['romance', 'The Romance Collection', 'Soft florals and a sweet kiss of cherry, for slow evenings in.', [
    ['Rose Romance', 'Rose', 'Roses'], ['Midnight Jasmine', 'Jasmine', 'Jasmine flowers'],
    ['Lily Luxe', 'Lily', 'Lilies'], ['Cherry Kiss', 'Cherry', 'Hearts']]],
  ['fruity', 'The Fruity Collection', 'Ripe, juicy and bright: berries and citrus that wake up a room.', [
    ['Strawberry Bliss', 'Strawberry', 'Strawberries'], ['Raspberry Crush', 'Raspberry', 'Raspberries'],
    ['Blueberry Burst', 'Blueberry', 'Blueberries'], ['Tangerine Twist', 'Tangerine', 'Tangerines']]],
  ['sweet', 'The Sweet Indulgence Collection', 'Ice cream, candy floss and warm bakes. Every calorie, none of the guilt.', [
    ['Vanilla Dream', 'Ice cream', 'Ice creams'], ['Candy Clouds', 'Cotton candy', 'Clouds'],
    ['Cookie Crumble', 'Cookies', 'Cookies'], ['Pumpkin Spice', 'Pumpkin pie', 'Pumpkins'],
    ['Bear-y Sweet', 'Gummy bears', 'Gummy bears']]],
  ['fresh', 'The Fresh Escape Collection', 'Sea air, clean linen and a sparkle of lemon.', [
    ['Ocean Escape', 'Ocean', 'Seashells'], ['Pure Elegance', 'White linen', 'Bows'],
    ['Lemon Stardust', 'Lemon', 'Stars']]],
];

export const WAX_COLLECTIONS = RAW.map(([id, name, line, scents]) => ({
  id, name, line,
  img: img(`wax-col-${id}`), img800: img(`wax-col-${id}-800`),
  scents: scents.map(([n, scent, shape]) => ({ id: slug(n), name: n, scent, shape, img: img(`wax-melt-${slug(n)}`) })),
}));

/* The Gift Collection: Heather's gift sets and refills, ordered on WhatsApp. Ceramic burners may differ with availability. */
export const WAX_GIFTS = [
  ['the-little-melt', 'The Little Melt', 90, ['Ceramic burner', '3 wax melts', '2 tealights'], 'A first taste of Wax Appeal, boxed to give.'],
  ['the-scent-affair', 'The Scent Affair', 140, ['Ceramic burner', '6 wax melts', '4 tealights'], 'Twice the melts, for someone who likes to change the mood.'],
  ['the-ultimate-appeal', 'The Ultimate Appeal', 190, ['Ceramic burner', '10 wax melts', '6 tealights'], 'The full indulgence: a burner and ten melts to work through.'],
  ['melt-me-again', 'Melt Me Again', 50, ['6 assorted refill melts', 'No burner'], 'Refills for the burner you already love.'],
].map(([id, name, price, includes, line]) => ({ id, name, price, includes, line, img: img(`wax-gift-${id}`), img800: img(`wax-gift-${id}-800`) }));
export const WAX_BURNER_NOTE = 'Ceramic burners may differ depending on availability.';

export const WAX_COUNT = WAX_COLLECTIONS.reduce((n, c) => n + c.scents.length, 0);

/* A WhatsApp link with the order already written, for one scent or in general. */
export const waxOrder = (scent) => {
  const text = scent ? `Hi Heather, I’d like to order ${scent} wax melts from Wax Appeal.` : 'Hi Heather, I’d like to order Wax Appeal wax melts.';
  return `https://wa.me/${CONTACT.phoneIntl.replace('+', '')}?text=${encodeURIComponent(text)}`;
};
