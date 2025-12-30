import React, { useState } from "react";
import { supabase } from "../lib/supabase.js";

export default function Login() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");

  async function sendLink(e) {
    e.preventDefault();
    setMsg("Sending magic link…");

    const { error } = await supabase.auth.signInWithOtp({ email });
    if (error) setMsg(error.message);
    else setMsg("Check your email for the login link ✅");
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl bg-neutral-900 border border-neutral-800 p-6">
        <h1 className="text-2xl font-bold">Log in to TASE</h1>
        <p className="mt-2 text-neutral-300 text-sm">
          We’ll email you a login link (no password).
        </p>

        <form onSubmit={sendLink} className="mt-6 space-y-3">
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@email.com"
            className="w-full rounded-xl bg-neutral-950 border border-neutral-800 px-4 py-3 outline-none"
          />
          <button className="w-full rounded-xl bg-white text-black px-4 py-3 font-semibold hover:bg-neutral-200 transition">
            Send login link
          </button>
        </form>

        {msg && <div className="mt-4 text-sm text-neutral-300">{msg}</div>}
      </div>
    </div>
  );
}