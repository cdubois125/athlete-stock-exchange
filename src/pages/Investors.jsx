import React from "react";
import Navbar from "../components/Navbar.jsx";
import { usePortfolio } from "../portfolio/PortfolioContext.jsx";
import { useAuth } from "../auth/AuthContext.jsx";

export default function Investors() {
  const { user } = useAuth();
  const { totals, holdings, tradesEnriched, signOut } = usePortfolio();

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <Navbar />

      <div className="p-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold">Investor Dashboard</h1>
              <p className="mt-2 text-neutral-300">
                Logged in as: <span className="text-white font-semibold">{user?.email}</span>
              </p>
            </div>

            <button
              onClick={signOut}
              className="rounded-xl bg-neutral-900 border border-neutral-800 px-4 py-3 text-sm font-semibold hover:bg-neutral-800 transition"
            >
              Sign out
            </button>
          </div>

          {/* Summary cards */}
          <div className="mt-8 grid gap-4 md:grid-cols-4">
            <Card label="Equity" value={`$${(totals?.equity ?? 0).toFixed(2)}`} />
            <Card label="Cash" value={`$${(totals?.cash ?? 0).toFixed(2)}`} />
            <Card
              label="Holdings Value"
              value={`$${(totals?.holdingsValue ?? 0).toFixed(2)}`}
            />
            <Card
              label="Unrealized P/L"
              value={`$${(totals?.unrealized ?? 0).toFixed(2)}`}
              valueClassName={(totals?.unrealized ?? 0) >= 0 ? "text-green-400" : "text-red-400"}
            />
          </div>

          {/* Holdings */}
          <div className="mt-8 rounded-2xl bg-neutral-900 border border-neutral-800 p-5">
            <div className="font-semibold">Holdings</div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-neutral-400">
                  <tr className="border-b border-neutral-800">
                    <th className="text-left py-2 pr-4">Athlete</th>
                    <th className="text-left py-2 pr-4">Ticker</th>
                    <th className="text-right py-2 px-2">Shares</th>
                    <th className="text-right py-2 px-2">Avg Cost</th>
                    <th className="text-right py-2 px-2">Live</th>
                    <th className="text-right py-2 px-2">Mkt Value</th>
                    <th className="text-right py-2 pl-2">Unrealized</th>
                  </tr>
                </thead>
                <tbody>
                  {(holdings || []).length === 0 ? (
                    <tr>
                      <td className="py-4 text-neutral-400" colSpan={7}>
                        No holdings yet. Buy an athlete to see positions here.
                      </td>
                    </tr>
                  ) : (
                    holdings.map((h) => (
                      <tr key={h.athleteId} className="border-b border-neutral-800">
                        <td className="py-3 pr-4">
                          <div className="font-semibold">{h.name}</div>
                          <div className="text-xs text-neutral-400">{h.sport}</div>
                        </td>
                        <td className="py-3 pr-4 text-neutral-300">{h.ticker}</td>
                        <td className="py-3 px-2 text-right">{h.shares}</td>
                        <td className="py-3 px-2 text-right">${Number(h.avgCost).toFixed(2)}</td>
                        <td className="py-3 px-2 text-right">${Number(h.livePrice).toFixed(2)}</td>
                        <td className="py-3 px-2 text-right">${Number(h.marketValue).toFixed(2)}</td>
                        <td
                          className={[
                            "py-3 pl-2 text-right font-semibold",
                            Number(h.unrealized) >= 0 ? "text-green-400" : "text-red-400",
                          ].join(" ")}
                        >
                          ${Number(h.unrealized).toFixed(2)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-4 text-xs text-neutral-500">
              Allocation % is available too (we can add bars next).
            </div>
          </div>

          {/* Trades */}
          <div className="mt-8 rounded-2xl bg-neutral-900 border border-neutral-800 p-5">
            <div className="font-semibold">Trade Blotter</div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-neutral-400">
                  <tr className="border-b border-neutral-800">
                    <th className="text-left py-2 pr-4">Time</th>
                    <th className="text-left py-2 pr-4">Side</th>
                    <th className="text-left py-2 pr-4">Athlete</th>
                    <th className="text-left py-2 pr-4">Ticker</th>
                    <th className="text-right py-2 px-2">Qty</th>
                    <th className="text-right py-2 px-2">Price</th>
                    <th className="text-right py-2 pl-2">Royalty</th>
                  </tr>
                </thead>
                <tbody>
                  {(tradesEnriched || []).length === 0 ? (
                    <tr>
                      <td className="py-4 text-neutral-400" colSpan={7}>
                        No trades yet.
                      </td>
                    </tr>
                  ) : (
                    tradesEnriched.map((t, idx) => (
                      <tr key={idx} className="border-b border-neutral-800">
                        <td className="py-3 pr-4 text-neutral-300">
                          {new Date(t.ts).toLocaleString()}
                        </td>
                        <td
                          className={[
                            "py-3 pr-4 font-semibold",
                            t.side === "BUY" ? "text-green-400" : "text-red-400",
                          ].join(" ")}
                        >
                          {t.side}
                        </td>
                        <td className="py-3 pr-4">{t.athleteName}</td>
                        <td className="py-3 pr-4 text-neutral-300">{t.athleteTicker}</td>
                        <td className="py-3 px-2 text-right">{t.qty}</td>
                        <td className="py-3 px-2 text-right">${Number(t.price).toFixed(2)}</td>
                        <td className="py-3 pl-2 text-right text-neutral-300">
                          ${Number(t.royalty).toFixed(2)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Card({ label, value, valueClassName = "" }) {
  return (
    <div className="rounded-2xl bg-neutral-900 border border-neutral-800 p-4">
      <div className="text-sm text-neutral-400">{label}</div>
      <div className={`mt-2 text-2xl font-semibold ${valueClassName}`}>{value}</div>
    </div>
  );
}