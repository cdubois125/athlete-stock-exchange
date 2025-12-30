import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import logo from "../assets/tase-logo.png";

function NavItem({ to, children }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        [
          "px-3 py-2 rounded-xl text-sm font-semibold transition border",
          isActive
            ? "bg-white text-black border-white"
            : "text-neutral-200 border-neutral-800 hover:bg-neutral-900",
        ].join(" ")
      }
    >
      {children}
    </NavLink>
  );
}

export default function Navbar() {
  const navigate = useNavigate();

  return (
    <div className="sticky top-0 z-50 bg-neutral-950/80 backdrop-blur border-b border-neutral-900">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
        {/* Left: Logo + name */}
        <button
          onClick={() => navigate("/welcome")}
          className="flex items-center gap-3 text-left"
        >
          <img
            src={logo}
            alt="TASE logo"
            className="h-10 w-10 rounded-xl object-cover border border-neutral-800"
          />
          <div className="leading-tight">
            <div className="text-white font-bold">TASE</div>
            <div className="text-xs text-neutral-400">
              The Athlete Stock Exchange
            </div>
          </div>
        </button>

        {/* Right: Links */}
        <div className="flex items-center gap-2">
          <NavItem to="/market">Market</NavItem>
          <NavItem to="/athletes">Athletes</NavItem>
          <NavItem to="/investors">Investors</NavItem>
        </div>
      </div>
    </div>
  );
}