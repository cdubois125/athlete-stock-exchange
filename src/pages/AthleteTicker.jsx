// src/pages/AthleteTicker.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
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

const RANGE_TABS = [
  { key: "1D", label: "1D", minutes: 60 * 24 },
  { key: "1W", label: "1W", minutes: 60 * 24 * 7 },
  { key: "1M", label: "1M", minutes: 60 * 24 * 30 },
  { key: "YTD", label: "YTD", minutes: 60 * 24 * 180 },
  { key: "1Y", label: "1Y", minutes: 60 * 24 * 365 },
  { key: "3Y", label: "3Y", minutes: 60 * 24 * 365 * 3 },
];

// --- synthetic history generator (prototype visuals) ---
function makeSeries({ start = 100, points = 80, stepMs = 60_000, vol = 3 }) {
  const now = Date.now();
  let value = start;
  const data = [];
  for (let i = points - 1; i >= 0; i--) {
    value = value + (Math.random() - 0.5) * vol;
    data.push({
      ts: now - i * stepMs,
      price: Number(value.toFixed(2)),
    });
  }
  return data;
}

function formatTime(ts) {
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatDate(ts) {
  const d = new Date(ts);
  return d.toLocaleDateString([], { month: "short", day: "numeric" });
}

export default function AthleteTicker() {
  const navigate = useNavigate();
  const { slug } = useParams(); // IMPORTANT: route should be /ticker/:slug

  const [rangeKey, setRangeKey] = useState("1D");
  const [athlete, setAthlete] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  // Fetch athlete by slug from Supabase
  useEffect(() => {
    let mounted = true;

    async function load() {
      setLoading(true);
      setErr("");

      if (!slug) {
        setErr("Missing athlete slug in URL.");
        setAthlete(null);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("athletes")
        .select("id, name, sport, ticker, slug, last_price, change_pct")
        .eq("slug", slug)
        .maybeSingle();

      if (!mounted) return;

      if (error) {
        setErr(error.message);
        setAthlete(null);
      } else if (!data) {
        setErr(`Athlete not found for slug: "${slug}"`);
        setAthlete(null);
      } else {
        setAthlete(data);
      }

      setLoading(false);
    }

    load();
    return () => {
      mounted = false;
    };
  }, [slug]);

  const series = useMemo(() => {
    if (!athlete) return [];
    const tab = RANGE_TABS.find((t) => t.key === rangeKey) || RANGE_TABS[0];

    const points =
      rangeKey === "1D"
        ? 70
        : rangeKey === "1W"
        ? 90
        : rangeKey === "1M"
        ? 110
        : rangeKey === "YTD"
        ? 130
        : rangeKey === "1Y"
        ? 150
        : 170;

    const stepMs = Math.max(60_000, Math.floor((tab.minutes * 60_000) / points));

    // Higher price => a bit more “movement” to feel alive
    const vol = Math.max(2, Math.min(10, Number(athlete.last_price || 100) / 30));

    return makeSeries({
      start: Number(athlete.last_price || 100),
      points,
      stepMs,
      vol,
    });
  }, [athlete, rangeKey]);

  const change = useMemo(() => {
    if (series.length < 2) return { abs: 0, pct: 0 };
    const first = series[0].price;
    const last = series[series.length - 1].price;
    const abs = Number((last - first).toFixed(2));
    const pct = first === 0 ? 0 : Number(((abs / first) * 100).toFixed(2));
    return { abs, pct };
  }, [series]);

  const chartXAxisFormatter = useMemo(() => {
    // for longer ranges, show dates; for short ranges, show time
    if (rangeKey === "1D") return formatTime;
    if (rangeKey === "1W") return formatTime;
    return formatDate;
  }, [rangeKey]);

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />

      <div className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex items-start justify-between gap-6">
          <div>
            <div className="text-sm text-neutral-400">
              {athlete?.sport ? `${athlete.sport} • ` : ""}
              {athlete?.ticker ? `$${athlete.ticker}` : ""}
            </div>
            <h1 className="mt-2 text-5xl font-bold tracking-tight">
              {loading ? "Loading…" : athlete?.name || "Athlete"}
            </h1>
            <p className="mt-2 text-neutral-300">
              Individual athlete ticker page (prototype).
            </p>
          </div>

          <button
            onClick={() => navigate("/market")}
            className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm hover:bg-white/10"
          >
            Back to Market →
          </button>
        </div>

        {err ? (
          <div className="mt-8 rounded-3xl border border-red-500/20 bg-red-500/10 p-6 text-red-200">
            <div className="font-semibold">Ticker error</div>
            <div className="mt-2">{err}</div>
            <div className="mt-3 text-sm text-red-200/80">
              Tip: make sure the Market cards navigate to <code>/ticker/{`{athlete.slug}`}</code>{" "}
              and that your athletes table has a <code>slug</code> column.
            </div>
          </div>
        ) : null}

        {/* RANGE TABS */}
        <div className="mt-8 flex flex-wrap gap-2">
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

        {/* PRICE / STATS */}
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <div className="text-sm text-neutral-300">Last price</div>
            <div className="mt-2 text-4xl font-bold">
              ${Number(athlete?.last_price || 0).toFixed(2)}
            </div>
            <div
              className={
                "mt-2 text-sm " +
                (Number(athlete?.change_pct || 0) >= 0 ? "text-green-400" : "text-red-400")
              }
            >
              {Number(athlete?.change_pct || 0) >= 0 ? "+" : ""}
              {Number(athlete?.change_pct || 0).toFixed(2)}% (snapshot)
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <div className="text-sm text-neutral-300">Range change ({rangeKey})</div>
            <div
              className={
                "mt-2 text-4xl font-bold " +
                (change.abs >= 0 ? "text-green-400" : "text-red-400")
              }
            >
              {change.abs >= 0 ? "+" : ""}
              {change.abs}
            </div>
            <div className="mt-2 text-sm text-neutral-300">
              {change.pct >= 0 ? "+" : ""}
              {change.pct}%
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <div className="text-sm text-neutral-300">Prototype note</div>
            <div className="mt-2 text-neutral-300">
              This chart is synthetic right now. Next upgrade: store real historical prices per athlete.
            </div>
          </div>
        </div>

        {/* CHART */}
        <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-6">
          <div className="flex items-center justify-between">
            <div className="text-lg font-semibold">Price chart</div>
            <div className="text-sm text-neutral-300">{rangeKey}</div>
          </div>

          <div className="mt-4 h-80 rounded-2xl bg-black/30 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series}>
                <XAxis
                  dataKey="ts"
                  tickFormatter={chartXAxisFormatter}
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
                  formatter={(v) => [`$${Number(v).toFixed(2)}`, "Price"]}
                />
                <Line type="monotone" dataKey="price" dot={false} strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 text-xs text-neutral-400">
            When we hook real trades to pricing, this will become “real” instead of synthetic.
          </div>
        </div>
      </div>
    </div>
  );
}