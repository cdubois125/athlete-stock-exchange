import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { ATHLETES as SEED } from "../data/athletes.js";

const MarketContext = createContext(null);

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function pctChange(newP, oldP) {
  if (!oldP) return 0;
  return ((newP - oldP) / oldP) * 100;
}

function seedHistory(basePrice, points = 40) {
  const now = Date.now();
  let v = basePrice;
  return Array.from({ length: points }).map((_, i) => {
    const t = now - (points - 1 - i) * 1000;
    v = clamp(v + (Math.random() - 0.5) * (basePrice * 0.01), 1, 100000);
    return { t, value: Number(v.toFixed(2)) };
  });
}

export function MarketProvider({ children }) {
  // prices keyed by athlete id
  const [prices, setPrices] = useState(() => {
    const map = {};
    for (const a of SEED) {
      map[a.id] = {
        price: a.price,
        prev: a.price,
        changePct: a.changePct ?? 0,
      };
    }
    return map;
  });

  // per-athlete chart history (last 60 seconds)
  const [historyById, setHistoryById] = useState(() => {
    const hist = {};
    for (const a of SEED) {
      hist[a.id] = seedHistory(a.price, 40);
    }
    return hist;
  });

  // index chart history
  const [indexPoints, setIndexPoints] = useState(() => {
    const now = Date.now();
    return Array.from({ length: 40 }).map((_, i) => ({
      t: now - (39 - i) * 1000,
      value: 1000,
    }));
  });

  // Derived list: seed metadata + live prices
  const athletesLive = useMemo(() => {
    return SEED.map((a) => {
      const live = prices[a.id];
      return {
        ...a,
        price: live?.price ?? a.price,
        changePct: live?.changePct ?? a.changePct ?? 0,
      };
    });
  }, [prices]);

  // Derived index value (prototype): normalized average of prices
  const indexValue = useMemo(() => {
    const vals = athletesLive.map((a) => a.price);
    const avg = vals.reduce((s, v) => s + v, 0) / Math.max(1, vals.length);
    return Number((avg * 7).toFixed(2)); // normalized around ~1000-ish
  }, [athletesLive]);

  // Tick the market every 1 second: update ALL prices + histories + index history
  useEffect(() => {
    const id = setInterval(() => {
      setPrices((prev) => {
        const next = { ...prev };

        for (const key of Object.keys(next)) {
          const cur = next[key].price;

          // Random walk volatility (2% step max-ish)
          const step = (Math.random() - 0.5) * cur * 0.02;
          const newPrice = clamp(cur + step, 1, 100000);

          next[key] = {
            price: Number(newPrice.toFixed(2)),
            prev: cur,
            changePct: Number(pctChange(newPrice, cur).toFixed(2)),
          };
        }

        return next;
      });
    }, 1000);

    return () => clearInterval(id);
  }, []);

  // Whenever prices change, append to each athlete’s history and the index history
  useEffect(() => {
    const now = Date.now();

    setHistoryById((prev) => {
      const next = { ...prev };
      for (const a of SEED) {
        const live = prices[a.id];
        const arr = prev[a.id] ?? [];
        const appended = [...arr.slice(-59), { t: now, value: live?.price ?? a.price }];
        next[a.id] = appended;
      }
      return next;
    });

    setIndexPoints((prev) => {
      const appended = [...prev.slice(-59), { t: now, value: indexValue }];
      return appended;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prices, indexValue]);

  const value = useMemo(
    () => ({
      athletesLive,
      prices,
      historyById,
      indexPoints,
      indexValue,
    }),
    [athletesLive, prices, historyById, indexPoints, indexValue]
  );

  return <MarketContext.Provider value={value}>{children}</MarketContext.Provider>;
}

export function useMarket() {
  const ctx = useContext(MarketContext);
  if (!ctx) throw new Error("useMarket must be used inside MarketProvider");
  return ctx;
}