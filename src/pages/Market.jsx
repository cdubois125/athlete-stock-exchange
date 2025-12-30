// src/pages/Market.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import Navbar from "../components/Navbar.jsx";
import { supabase } from "../lib/supabase.js";

// If you have PortfolioContext, we’ll use it. If not, Market still renders fine.
let usePortfolioSafe = null;
try {
  // eslint-disable-next-line import/no-unresolved
  // @ts-ignore
  // If you don't have this file/path, we just won't use it.
  // Adjust if your path differs.
  // eslint-disable-next-line
  usePortfolioSafe = require("../portfolio/PortfolioContext.jsx").usePortfolio;
} catch (e) {
  usePortfolioSafe = null;
}

const RANGE_TABS = [
  { key: "1D", label: "1D", points: 70, minutes: 60 * 24 },
  { key: "1W", label: "1W", points: 90, minutes: 60 * 24 * 7 },
  { key: "1M", label: "1M", points: 110, minutes: 60 * 24 * 30 },
  { key: "YTD", label: "YTD", points: 130, minutes: 60 * 24 * 180 },
  { key: "1Y", label: "1Y", points: 150, minutes: 60 * 24 * 365 },
  { key: "3Y", label: "3Y", points: 170, minutes: 60 * 24 * 365 * 3 },
];

function makeSeries({ start = 1000, points = 80, stepMs = 60_000, vol = 6 }) {
  const now = Date.now();
  let value = start;
  const data = [];
  for (let i = points - 1; i >= 0; i--) {
    value = value + (Math.random() - 0.5) * vol;
    data.push({ ts: now - i * stepMs, value: Number(value.toFixed(2)) });
  }
  return data;
}

function fmtTime(ts) {
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function fmtDate(ts) {
  const d = new Date(ts);
  return d.toLocaleDateString([], { month: "short", day: "numeric" });
}

function safeTicker(a) {
  // handles “ticker missing” weirdness without breaking UI
  const t = (a?.ticker || "").trim();
  if (t) return t;
  // fallback: first initial(s) of name
  const parts = (a?.name || "").split(" ").filter(Boolean);
  return parts.slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "TASE";
}

export default function Market() {
  const navigate = useNavigate();

  const portfolio =
    typeof usePortfolioSafe === "function" ? usePortfolioSafe() : null;

  const [rangeKey, setRangeKey] = useState("1D");
  const [athletes, setAthletes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  // Load athletes from Supabase
  useEffect(() => {
    let mounted = true;

    async function load() {
      setLoading(true);
      setErr("");

      const { data, error } = await supabase
        .from("athletes")
        .select("id, name, sport, ticker, slug, last_price, change_pct")
        .order("name", { ascending: true });

      if (!mounted) return;

      if (error) {
        setErr(error.message);
        setAthletes([]);
      } else {
        setAthletes(data || []);
      }

      setLoading(false);
    }

    load();
    return () => {
      mounted = false;
    };
  }, []);

  const tab = useMemo(
    () => RANGE_TABS.find((t) => t.key === rangeKey) || RANGE_TABS[0],
    [rangeKey]
  );

  // Prototype index series (synthetic)
  const indexSeries = useMemo(() => {
    // start index near 1000, move more for shorter ranges
    const base = 1000;
    const stepMs = Math.max(60_000, Math.floor((tab.minutes * 60_000) / tab.points));
    const vol =
      rangeKey === "1D" ? 7 : rangeKey === "1W" ? 9 : rangeKey === "1M" ? 11 : 14;

    return makeSeries({ start: base, points: tab.points, stepMs, vol });
  }, [tab.minutes, tab.points, rangeKey]);

  const indexChange = useMemo(() => {
    if (indexSeries.length < 2) return { abs: 0, pct: 0 };
    const first = indexSeries[0].value;
    const last = indexSeries[indexSeries.length - 1].value;
    const abs = Number((last - first).toFixed(2));
    const pct = first === 0 ? 0 : Number(((abs / first) * 100).toFixed(2));
    return { abs, pct, last };
  }, [indexSeries]);

  const topMovers = useMemo(() => {
    const arr = [...athletes];
    arr.sort((a, b) => Math.abs(Number(b.change_pct || 0)) - Math.abs(Number(a.change_pct || 0)));
    return arr.slice(0, 4);
  }, [athletes]);

  const xTick = useMemo(() => {
    if (rangeKey === "1D" || rangeKey === "1W") return fmtTime;
    return fmtDate;
  }, [rangeKey]);

  async function trade(slug, side) {
    const a = athletes.find((x) => x.slug === slug);
    if (!a) {
      alert("Athlete not found — check that your athletes table has a slug and Market uses it.");
      return;
    }

    const price = Number(a.last_price || 0);
    const qty = 1;

    // If your PortfolioContext has executeTrade, use it.
    if (portfolio?.executeTrade) {
      try {
        await portfolio.executeTrade({
          athleteSlug: slug,
          side,
          qty,
          price,
        });
        return;
      } catch (e) {
        alert(`Trade failed: ${e.message || e}`);
        return;
      }
    }

    // Otherwise: just a friendly placeholder
    alert(
      `Prototype trade: ${side.toUpperCase()} ${qty} of ${a.name} @ $${price.toFixed(2)}.\n\nNext step is wiring this to your trades/positions tables.`
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />

      <div className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex items-start justify-between gap-6">
          <div>
            <h1 className="text-5xl font-bold tracking-tight">Market</h1>
            <p className="mt-2 text-neutral-300">
              Buy/sell fan-backed sponsorship tokens (prototype).
            </p>
          </div>

          <button
            onClick={() => navigate("/welcome")}
            className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm hover:bg-white/10"
          >
            Back home →
          </button>
        </div>

        {/* RANGE TABS (this is what disappeared before) */}
        <div className="mt-7 flex flex-wrap gap-2">
          {RANGE_TABS.map((t) => {
            const active = t.key === rangeKey;
            return (
              <button
                key={t.key}
                onClick={() => setRangeKey(t.key)}
                className={
                  "rounded-full px-4 py-2 text-sm border " +
                  (active
                    ? "border-white bg-white text-black"
                    : "border-white/15 bg-white/5 text-white hover:bg-white/10")
                }
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* INDEX CARD */}
        <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-neutral-300">TASE100</div>
              <div className="mt-1 text-4xl font-bold">
                {Number(indexChange.last || 1000).toFixed(2)}
              </div>
              <div
                className={
                  "mt-1 text-sm " +
                  (indexChange.abs >= 0 ? "text-green-400" : "text-red-400")
                }
              >
                {indexChange.abs >= 0 ? "+" : ""}
                {indexChange.abs} ({indexChange.pct >= 0 ? "+" : ""}
                {indexChange.pct}%)
              </div>
            </div>

            <div className="text-sm text-neutral-300">{rangeKey}</div>
          </div>

          <div className="mt-4 h-72 rounded-2xl bg-black/30 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={indexSeries}>
                <XAxis
                  dataKey="ts"
                  tickFormatter={xTick}
                  minTickGap={28}
                  stroke="rgba(255,255,255,0.35)"
                />
                <YAxis
                  domain={["auto", "auto"]}
                  stroke="rgba(255,255,255,0.35)"
                  width={40}
                />
                <Tooltip
                  labelFormatter={(v) => new Date(v).toLocaleString()}
                  formatter={(v) => [Number(v).toFixed(2), "TASE100"]}
                />
                <Line type="monotone" dataKey="value" dot={false} strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 text-xs text-neutral-400">
            Longer ranges are synthetic for now (we’ll store real history soon).
          </div>
        </div>

        {/* MOVERS */}
        <div className="mt-8">
          <div className="text-sm font-semibold">Top Movers (prototype)</div>

          {err ? (
            <div className="mt-3 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-red-200">
              {err}
            </div>
          ) : null}

          <div className="mt-3 grid gap-4 md:grid-cols-3">
            {topMovers.map((a) => (
              <button
                key={a.slug || a.id}
                onClick={() => navigate(`/ticker/${a.slug}`)} // <-- fixes “athlete not found”
                className="text-left rounded-3xl border border-white/10 bg-white/5 p-5 hover:bg-white/10"
              >
                <div className="text-xs text-neutral-400">{safeTicker(a)}</div>
                <div className="mt-1 text-xl font-bold">{a.name}</div>
                <div className="text-sm text-neutral-300">{a.sport}</div>

                <div className="mt-3 flex items-end justify-between">
                  <div className="text-lg font-semibold">
                    ${Number(a.last_price || 0).toFixed(2)}
                  </div>
                  <div
                    className={
                      "text-sm " +
                      (Number(a.change_pct || 0) >= 0 ? "text-green-400" : "text-red-400")
                    }
                  >
                    {Number(a.change_pct || 0) >= 0 ? "+" : ""}
                    {Number(a.change_pct || 0).toFixed(2)}%
                  </div>
                </div>

                <div className="mt-3 text-xs text-neutral-400">
                  Click to open ticker →
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* ATHLETE LIST */}
        <div className="mt-10">
          <div className="text-sm font-semibold">Trade</div>

          {loading ? (
            <div className="mt-3 text-neutral-300">Loading athletes…</div>
          ) : athletes.length === 0 ? (
            <div className="mt-3 text-neutral-300">
              No athletes found. (Check your Supabase table `athletes`.)
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {athletes.map((a) => (
                <div
                  key={a.slug || a.id}
                  className="rounded-3xl border border-white/10 bg-white/5 p-6"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                      <div className="text-xl font-bold">{a.name}</div>
                      <div className="text-sm text-neutral-300">{a.sport}</div>
                      <div className="mt-3 flex gap-2">
                        <button
                          onClick={() => trade(a.slug, "buy")}
                          className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-black hover:opacity-90"
                        >
                          Buy 1
                        </button>
                        <button
                          onClick={() => trade(a.slug, "sell")}
                          className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold hover:bg-white/10"
                        >
                          Sell 1
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <div className="text-2xl font-bold">
                          ${Number(a.last_price || 0).toFixed(2)}
                        </div>
                        <div
                          className={
                            "text-sm " +
                            (Number(a.change_pct || 0) >= 0
                              ? "text-green-400"
                              : "text-red-400")
                          }
                        >
                          {Number(a.change_pct || 0) >= 0 ? "+" : ""}
                          {Number(a.change_pct || 0).toFixed(2)}%
                        </div>
                      </div>

                      <button
                        onClick={() => navigate(`/ticker/${a.slug}`)} // <-- fixes “athlete not found”
                        className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm hover:bg-white/10"
                      >
                        View ticker →
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-8 text-xs text-neutral-500">
          Prototype only. Not a real trading platform.
        </div>
      </div>
    </div>
  );
}