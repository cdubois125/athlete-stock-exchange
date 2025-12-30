import React, { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";
import { supabase } from "../lib/supabase.js";

export default function ProfileGate({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  const [checking, setChecking] = useState(true);
  const [hasProfile, setHasProfile] = useState(false);

  useEffect(() => {
    let alive = true;

    async function check() {
      if (!user) {
        setChecking(false);
        setHasProfile(false);
        return;
      }

      setChecking(true);
      const { data, error } = await supabase
        .from("profiles")
        .select("id, role")
        .eq("id", user.id)
        .maybeSingle();

      if (!alive) return;

      if (error) {
        console.error("ProfileGate error:", error);
        setHasProfile(false);
      } else {
        setHasProfile(!!data?.id);
      }
      setChecking(false);
    }

    check();
    return () => {
      alive = false;
    };
  }, [user]);

  if (loading || checking) {
    return (
      <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center">
        Loading…
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (!hasProfile) {
    return <Navigate to="/onboard" replace />;
  }

  return children;
}