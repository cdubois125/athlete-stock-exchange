import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase.js";

export default function AuthCallback() {
  const navigate = useNavigate();
  const [status, setStatus] = useState("Finishing login…");

  useEffect(() => {
    async function finishLogin() {
      try {
        // Supabase magic link adds a ?code= parameter to the URL
        const url = new URL(window.location.href);
        const code = url.searchParams.get("code");

        if (!code) {
          setStatus("No login code found. Redirecting…");
          setTimeout(() => navigate("/login", { replace: true }), 800);
          return;
        }

        // IMPORTANT: this exchanges the code for a session
        const { error } = await supabase.auth.exchangeCodeForSession(code);

        if (error) {
          console.error("Auth callback error:", error);
          setStatus("Login failed. Redirecting…");
          setTimeout(() => navigate("/login", { replace: true }), 800);
          return;
        }

        // Session is now saved in the browser
        setStatus("Logged in ✅ Redirecting…");
        setTimeout(() => navigate("/landing", { replace: true }), 600);
      } catch (err) {
        console.error(err);
        setStatus("Unexpected error. Redirecting…");
        setTimeout(() => navigate("/login", { replace: true }), 800);
      }
    }

    finishLogin();
  }, [navigate]);

  return (
    <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center">
      <div className="rounded-2xl bg-neutral-900 border border-neutral-800 px-6 py-4">
        <div className="text-lg font-semibold">{status}</div>
        <div className="mt-2 text-sm text-neutral-400">
          Please wait, completing secure sign-in…
        </div>
      </div>
    </div>
  );
}