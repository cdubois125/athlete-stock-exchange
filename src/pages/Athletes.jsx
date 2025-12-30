// src/pages/Athletes.jsx
import React, { useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar.jsx";
import { supabase } from "../lib/supabase.js";
import { useAuth } from "../auth/AuthContext.jsx";
import { useNavigate } from "react-router-dom";

const ROYALTY_RATE = 0.0025; // 0.25% per trade (prototype)

function fmtMoney(n) {
  const x = Number(n || 0);
  return x.toLocaleString(undefined, { style: "currency", currency: "USD" });
}

export default function Athletes() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  const [athlete, setAthlete] = useState(null);
  const [trades, setTrades] = useState([]);
  const [error, setError] = useState(null);

  // Load linked athlete for this user
  useEffect(() => {
    if (!user) return;

    const loadAthlete = async () => {
      setError(null);

      const { data, error } = await supabase
        .from("athlete_accounts")
        .select("athlete:athletes(*)")
        .eq("user_id", user.id)
        .single();

      if (error) {
        setError("This account is not linked to an athlete profile yet.");
        return;
      }

      setAthlete(data.athlete);
    };

    loadAthlete();
  }, [user]);

  // Load trades for this athlete
  useEffect(() => {
    if (!athlete) return;

    const loadTrades = async () => {
      const { data, error } = await supabase
        .from("trades")
        .select("*")
        .eq("athlete_id", athlete.id)
        .order("created_at", { ascending: false });

      if (!error) setTrades(data || []);
    };

    loadTrades();
  }, [athlete]);

  const metrics = useMemo(() => {
    const totalVolume = trades.reduce(
      (sum, t) => sum + Number(t.price) * Number(t.qty),
      0
    );
    return {
      tradesCount: trades.length,
      volumeLifetime: totalVolume,
      royaltiesLifetime: totalVolume * ROYALTY_RATE,
    };
  }, [trades]);

  if (loading) return null;

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <Navbar />

      <div className="mx-auto max-w-6xl px-6 py-10">
        {/* Page header */}
        <div className="mb-8">
          <div className="text-sm uppercase tracking-wider text-neutral-500">
            Athlete dashboard
          </div>
          <h1 className="mt-2 text-4xl font-bold">TASE for Athletes</h1>
        </div>

        {/* Error card */}
        {error && (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-red-300">
            <div className="font-semibold">Something’s not linked yet</div>
            <div className="mt-1">{error}</div>
            <div className="mt-3 text-sm text-neutral-300/80">
              Tip: This usually means your user isn’t linked in{" "}
              <code className="rounded bg-black/30 px-1 py-0.5">athlete_accounts</code>.
            </div>
          </div>
        )}

        {/* Main content */}
        {athlete && (
          <>
            {/* Athlete header row */}
            <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div>
                <div className="text-sm text-neutral-400">
                  {athlete.sport} • ${String(athlete.ticker || "").toUpperCase()}
                </div>
                <div className="mt-1 text-3xl font-semibold">{athlete.name}</div>
              </div>

              <div className="rounded-2xl bg-neutral-900/70 p-5 ring-1 ring-white/5">
                <div className="text-sm text-neutral-400">Royalty rate</div>
                <div className="mt-1 text-3xl font-bold">
                  {(ROYALTY_RATE * 100).toFixed(2)}%
                </div>
                <div className="text-xs text-neutral-500">per trade (prototype)</div>
              </div>
            </div>

            {/* Metric cards */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <Metric label="Trades counted" value={metrics.tradesCount} />
              <Metric label="Volume (lifetime)" value={fmtMoney(metrics.volumeLifetime)} />
              <Metric
                label="Royalties (lifetime)"
                value={fmtMoney(metrics.royaltiesLifetime)}
              />
            </div>

            {/* Trades table */}
            <div className="mt-10 rounded-2xl bg-neutral-900/70 p-6 ring-1 ring-white/5">
              <div className="mb-4 text-lg font-semibold">Recent trades (your ticker)</div>

              {trades.length === 0 ? (
                <div className="text-sm text-neutral-400">No trades yet.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="text-neutral-400">
                      <tr className="border-b border-white/10">
                        <th className="pb-3 text-left font-medium">Time</th>
                        <th className="pb-3 text-right font-medium">Qty</th>
                        <th className="pb-3 text-right font-medium">Price</th>
                        <th className="pb-3 text-right font-medium">Notional</th>
                      </tr>
                    </thead>
                    <tbody>
                      {trades.slice(0, 12).map((t) => (
                        <tr key={t.id} className="border-b border-white/5 last:border-b-0">
                          <td className="py-3 text-neutral-200">
                            {new Date(t.created_at).toLocaleString()}
                          </td>
                          <td className="py-3 text-right text-neutral-200">{t.qty}</td>
                          <td className="py-3 text-right text-neutral-200">
                            {fmtMoney(t.price)}
                          </td>
                          <td className="py-3 text-right text-neutral-200">
                            {fmtMoney(Number(t.price) * Number(t.qty))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Footer button */}
            <div className="mt-6">
              <button
                onClick={() => navigate("/market")}
                className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-neutral-200"
              >
                View market →
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div className="rounded-2xl bg-neutral-900/70 p-6 ring-1 ring-white/5">
      <div className="text-sm text-neutral-400">{label}</div>
      <div className="mt-2 text-2xl font-semibold text-white">{value}</div>
    </div>
  );
}