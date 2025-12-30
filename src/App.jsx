import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Landing from "./pages/Landing.jsx";
import Market from "./pages/Market.jsx";
import Athletes from "./pages/Athletes.jsx";
import Investors from "./pages/Investors.jsx";

// If you already use auth protection in your app, keep these imports.
// If you DON'T have them, you can delete these two lines and remove the wrappers below.
import RequireAuth from "./auth/RequireAuth.jsx";
import AuthCallback from "./auth/AuthCallback.jsx";
import Login from "./pages/Login.jsx";

export default function App() {
  return (
    <Routes>
      {/* New “intro -> welcome” experience */}
      <Route path="/" element={<Landing />} />

      {/* If you already have login/callback flows, keep these */}
      <Route path="/login" element={<Login />} />
      <Route path="/auth/callback" element={<AuthCallback />} />

      {/* Routes */}
      <Route path="/market" element={<Market />} />

      {/* If your Athletes/Investors pages should require login, keep RequireAuth.
          If you want them public for now, remove RequireAuth wrappers. */}
      <Route
        path="/athletes"
        element={
          <RequireAuth>
            <Athletes />
          </RequireAuth>
        }
      />
      <Route
        path="/investors"
        element={
          <RequireAuth>
            <Investors />
          </RequireAuth>
        }
      />

      {/* fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}