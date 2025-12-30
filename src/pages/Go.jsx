import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "../lib/supabase.js";
import { useAuth } from "../auth/AuthContext.jsx";

export default function Go() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { user, loading } = useAuth();

  // Optional: /go?role=athlete OR /go?role=investor
  const requestedRole = params.get("role"); // "athlete" | "investor" | null

  const [status, setStatus] = useState("Checking your account…");

  useEffect(() => {
    let alive = true;

    async function run() {
      if (loading) return;

      // 1) Not logged in -> go login
      if (!user) {
        navigate("/login", { replace: true });
        return;
      }

      // 2) Fetch profile role from Supabase
      setStatus("Loading your profile…");

      const { data, error } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      if (!alive) return;

      // If the profiles table/policy isn't ready yet, we'll treat as "needs onboard"
      if (error) {
        console.error("Go.jsx: profiles read error:", error);
        const q = requestedRole ? `?role=${requestedRole}` : "";
        navigate(`/onboard${q}`, { replace: true });
        return;
      }

      const savedRole = data?.role || null;

      // 3) If no role saved yet -> onboard (choose athlete/investor)
      if (!savedRole) {
        const q = requestedRole ? `?role=${requestedRole}` : "";
        navigate(`/onboard${q}`, { replace: true });
        return;
      }

      // 4) If user clicked a different role link, update profile role then route
      if (requestedRole && requestedRole !== savedRole) {
        setStatus("Updating your role…");

        const { error: updateErr } = await supabase
          .from("profiles")
          .update({ role: requestedRole })
          .eq("id", user.id);

        if (updateErr) {
          console.error("Go.jsx: profiles update error:", updateErr);
          // fallback: route using saved role if update fails
          navigate(savedRole === "athlete" ? "/athletes" : "/investors", { replace: true });
          return;
        }

        navigate(requestedRole === "athlete" ? "/athletes" : "/investors", { replace: true });
        return;
      }

      // 5) Normal path: route based on saved role
      navigate(savedRole === "athlete" ? "/athletes" : "/investors", { replace: true });
    }

    run();

    return () => {
      alive = false;
    };
  }, [loading, user, navigate, requestedRole]);

  return (
    <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center px-6">
      <div className="w-full max-w-md rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
        <div className="text-lg font-semibold">{status}</div>
        <div className="mt-2 text-sm text-neutral-400">One moment…</div>
      </div>
    </div>
  );
}