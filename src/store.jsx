import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { SCENTS } from './data/site.js';

const Ctx = createContext(null);
const KEY = 'md-bag-v2';   // v2: the catalogue lineup (six fragrances)
const PICK = 'md-scent-v2';

function readBag() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
}

export function StoreProvider({ children }) {
  // the scent the visitor has chosen (hero, a card, the finder, a picker); the sections below follow it
  const [scentId, setScentRaw] = useState(() => { try { const v = localStorage.getItem(PICK); return SCENTS.some((s) => s.id === v) ? v : SCENTS[0].id; } catch { return SCENTS[0].id; } });
  const [picked, setPicked] = useState(() => { try { return !!localStorage.getItem(PICK); } catch { return false; } });
  const setScentId = useCallback((id) => {
    if (!SCENTS.some((s) => s.id === id)) return;
    setScentRaw(id); setPicked(true);
    try { localStorage.setItem(PICK, id); } catch {}
  }, []);
  const [bag, setBag] = useState(readBag);
  const [bagOpen, setBagOpen] = useState(false);
  const [flash, setFlash] = useState(0);

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(bag)); } catch {} }, [bag]);

  const add = useCallback((item) => {
    setBag((b) => {
      const i = b.findIndex((x) => x.key === item.key);
      if (i < 0) return [...b, { ...item, qty: 1 }];
      const next = [...b]; next[i] = { ...next[i], qty: next[i].qty + 1 }; return next;
    });
    setFlash((n) => n + 1);
    setBagOpen(true);
  }, []);
  const setQty = useCallback((key, qty) => setBag((b) => (qty <= 0 ? b.filter((x) => x.key !== key) : b.map((x) => (x.key === key ? { ...x, qty } : x)))), []);

  const value = useMemo(() => ({
    scent: SCENTS.find((s) => s.id === scentId), setScentId, picked,
    bag, add, setQty, bagOpen, setBagOpen, flash,
    count: bag.reduce((n, x) => n + x.qty, 0),
  }), [scentId, picked, setScentId, bag, add, setQty, bagOpen, flash]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);
