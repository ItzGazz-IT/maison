import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { SCENTS } from './data/site.js';

const Ctx = createContext(null);
const KEY = 'md-bag-v1';

function readBag() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
}

export function StoreProvider({ children }) {
  const [scentId, setScentId] = useState(SCENTS[0].id);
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
    scent: SCENTS.find((s) => s.id === scentId), setScentId,
    bag, add, setQty, bagOpen, setBagOpen, flash,
    count: bag.reduce((n, x) => n + x.qty, 0),
  }), [scentId, bag, add, setQty, bagOpen, flash]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);
