import { useEffect } from 'react';
import { useStore } from '../store.jsx';
import { FREE_DELIVERY, checkoutUrl, formatPrice, formatRand, LINKS } from '../data/site.js';

export default function BagDrawer() {
  const { bag, setQty, bagOpen, setBagOpen } = useStore();
  const subtotal = bag.reduce((n, x) => n + (x.price || 0) * x.qty, 0);
  const allPriced = bag.every((x) => x.price != null);

  useEffect(() => {
    const k = (e) => e.key === 'Escape' && setBagOpen(false);
    window.addEventListener('keydown', k);
    document.body.classList.toggle('lock', bagOpen);
    return () => window.removeEventListener('keydown', k);
  }, [bagOpen, setBagOpen]);

  return (
    <div className={`drawer-wrap ${bagOpen ? 'open' : ''}`} aria-hidden={!bagOpen}>
      <button className="scrim" aria-label="Close bag" tabIndex={bagOpen ? 0 : -1} onClick={() => setBagOpen(false)} />
      <aside className="drawer" role="dialog" aria-label="Your bag" aria-modal="true">
        <header>
          <h2>Your bag</h2>
          <button className="close" onClick={() => setBagOpen(false)} aria-label="Close bag" tabIndex={bagOpen ? 0 : -1}>Close</button>
        </header>
        {bag.length === 0 ? (
          <div className="empty">
            <p>Nothing here yet.</p>
            <a className="text-link" href="/shop/fragrances/" onClick={() => setBagOpen(false)} tabIndex={bagOpen ? 0 : -1}>Browse the six fragrances</a>
          </div>
        ) : (
          <>
            <ul className="lines">
              {bag.map((x) => (
                <li key={x.key}>
                  <img src={x.img} alt="" />
                  <div>
                    <b>{x.name}</b>
                    {x.detail && <span>{x.detail}</span>}
                    <div className="qty">
                      <button onClick={() => setQty(x.key, x.qty - 1)} aria-label={`Remove one ${x.name}`} tabIndex={bagOpen ? 0 : -1}>−</button>
                      <output>{x.qty}</output>
                      <button onClick={() => setQty(x.key, x.qty + 1)} aria-label={`Add one ${x.name}`} tabIndex={bagOpen ? 0 : -1}>+</button>
                    </div>
                  </div>
                  <span className="price">{x.price != null ? formatPrice(x.price * x.qty) : 'At checkout'}</span>
                </li>
              ))}
            </ul>
            <footer>
              <div className="subtotal"><span>Subtotal</span><b>{formatPrice(subtotal)}{!allPriced && ' +'}</b></div>
              <div className={`free ${subtotal >= FREE_DELIVERY ? 'done' : ''}`} aria-live="polite">
                <p>{subtotal >= FREE_DELIVERY
                  ? <>Your delivery is <b>free</b>.</>
                  : <>Add <b>{formatPrice(FREE_DELIVERY - subtotal)}</b> for free delivery.</>}</p>
                <span className="free-bar" aria-hidden="true"><i style={{ transform: `scaleX(${Math.min(1, subtotal / FREE_DELIVERY)})` }} /></span>
                <small>Standard delivery in South Africa: R100, free over {formatRand(FREE_DELIVERY)}. Express R150.</small>
              </div>
              <a className="btn wide" href={checkoutUrl(bag)} tabIndex={bagOpen ? 0 : -1}>Checkout</a>
              <a className="text-link" href={LINKS.cart} tabIndex={bagOpen ? 0 : -1}>View the store cart</a>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
