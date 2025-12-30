import { createContext, useContext, useState } from "react";
import { ATHLETES, getAthleteById } from "../data/athletes.js";

const PortfolioContext = createContext();

export function PortfolioProvider({ children }) {
  // cash balance (mock)
  const [cash, setCash] = useState(1000);

  // positions: { athleteId: shares }
  const [positions, setPositions] = useState({});

  // trade history
  const [trades, setTrades] = useState([]);

  function buy(athleteId, shares = 1) {
    const athlete = getAthleteById(athleteId);
    if (!athlete) return;

    const cost = athlete.price * shares;
    if (cash < cost) return;

    setCash((c) => c - cost);

    setPositions((prev) => ({
      ...prev,
      [athleteId]: (prev[athleteId] || 0) + shares,
    }));

    setTrades((prev) => [
      {
        type: "BUY",
        athleteId,
        shares,
        price: athlete.price,
        timestamp: Date.now(),
      },
      ...prev,
    ]);
  }

  function sell(athleteId, shares = 1) {
    const athlete = getAthleteById(athleteId);
    if (!athlete) return;

    const owned = positions[athleteId] || 0;
    if (owned < shares) return;

    const proceeds = athlete.price * shares;

    setCash((c) => c + proceeds);

    setPositions((prev) => ({
      ...prev,
      [athleteId]: prev[athleteId] - shares,
    }));

    setTrades((prev) => [
      {
        type: "SELL",
        athleteId,
        shares,
        price: athlete.price,
        timestamp: Date.now(),
      },
      ...prev,
    ]);
  }

  function allocation() {
    const totalValue =
      cash +
      Object.entries(positions).reduce((sum, [id, shares]) => {
        const athlete = getAthleteById(id);
        return athlete ? sum + athlete.price * shares : sum;
      }, 0);

    return Object.entries(positions).map(([id, shares]) => {
      const athlete = getAthleteById(id);
      const value = athlete ? athlete.price * shares : 0;

      return {
        athleteId: id,
        name: athlete?.name,
        value,
        percent: totalValue ? (value / totalValue) * 100 : 0,
      };
    });
  }

  return (
    <PortfolioContext.Provider
      value={{
        cash,
        positions,
        trades,
        buy,
        sell,
        allocation,
        athletes: ATHLETES,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  return useContext(PortfolioContext);
}