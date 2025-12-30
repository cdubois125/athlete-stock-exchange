import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { supabase } from "../lib/supabase.js";

export default function Onboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [params] = useSearchParams();

  const [displayName, setDisplayName] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const defaultRole = params.get("role"); // "athlete" or "investor" (optional)

  async function save(role) {
    if (!user) {
      navigate("/login", { replace: true });
      return;
    }

    setSaving(true);
    setMsg("");

    const { error } = await supabase.from("profiles").upsert({
      id: user.id,
      role,
      display_name: displayName || user.email,
    });

    if (error) {
      console.error(error);
      setMsg(error.message);
      setSaving(false);
      return;
    }

    setSaving(false);
    navigate(role === "athlete" ? "/athletes" : "/investors", { replace: true });
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center p-6">
      <div className="w-full max-w-xl rounded-2xl bg-neutral-900 border border-neutral-800 p-6">
        <div className="text-sm text-neutral-400">Welcome to TASE</div>
        <h1 className="mt-1 text-3xl font-bold">Choose your experience</h1>
        <p className="mt-2 text-neutral-300 text-sm">
          We’ll set up your account role. You can change this later (admin settings later).
        </p>

        <div className="mt-6">
          <div className="text-sm text-neutral-400">Display name</div>
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="e.g., Charlie"
            className="mt-2 w-full rounded-xl bg-neutral-950 border border-neutral-800 px-4 py-3 outline-none"
          />
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button
            disabled={saving}
            onClick={() => save("athlete")}
            className={[
              "rounded-2xl px-4 py-4 border text-left transition",
              defaultRole === "athlete"
                ? "bg-white text-black border-white"
                : "bg-neutral-950 text-white border-neutral-800 hover:bg-neutral-800/40",
            ].join(" ")}
          >
            <div className="text-sm font-semibold">TASE for Athletes</div>
            <div className="mt-1 text-xs opacity-80">
              See royalties, engagement, and how your ticker is trading.
            </div>
          </button>

          <button
            disabled={saving}
            onClick={() => save("investor")}
            className={[
              "rounded-2xl px-4 py-4 border text-left transition",
              defaultRole === "investor"
                ? "bg-white text-black border-white"
                : "bg-neutral-950 text-white border-neutral-800 hover:bg-neutral-800/40",
            ].join(" ")}
          >
            <div className="text-sm font-semibold">TASE for Investors</div>
            <div className="mt-1 text-xs opacity-80">
              Track holdings, allocation, and your trade blotter.
            </div>
          </button>
        </div>

        {msg && <div className="mt-4 text-sm text-red-200">{msg}</div>}

        <div className="mt-6 text-xs text-neutral-500">
          Prototype only. Not a real trading platform.
        </div>
      </div>
    </div>
  );
}