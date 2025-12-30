// src/lib/trading.js
import { supabase } from "./supabase.js";

/**
 * Executes a trade in Supabase (atomic server-side).
 * side: "buy" | "sell"
 * qty: integer
 * price: number
 */
export async function executeTrade({ athleteId, side, qty, price }) {
  const { error } = await supabase.rpc("execute_trade", {
    p_athlete_id: athleteId,
    p_side: side,
    p_qty: qty,
    p_price: price,
  });

  if (error) throw error;
}

export async function fetchBalance() {
  const { data, error } = await supabase.from("profiles").select("balance").single();
  if (error) throw error;
  return data?.balance ?? 0;
}

export async function fetchTrades() {
  const { data, error } = await supabase
    .from("trades")
    .select("id, athlete_id, side, qty, price, created_at")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function fetchHoldings() {
  const { data, error } = await supabase.from("holdings").select("athlete_id, shares");
  if (error) throw error;
  return data ?? [];
}
