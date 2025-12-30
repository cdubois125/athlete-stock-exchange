import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Landing() {
  const navigate = useNavigate();

  // 0 = splash
  // 1 = welcome
  const [stage, setStage] = useState(0);

  const audioRef = useRef(null);
  const [audioStarted, setAudioStarted] = useState(false);

  const logoSrc = "/branding/tase-logo.png";
  const audioSrc = "/branding/tase-ambience.mp3";

  // Setup audio once
  useEffect(() => {
    const audio = new Audio(audioSrc);
    audio.loop = true;
    audio.volume = 0.75;
    audioRef.current = audio;

    return () => {
      audio.pause();
      audio.src = "";
    };
  }, []);

  async function startExperience() {
    if (!audioStarted && audioRef.current) {
      try {
        await audioRef.current.play();
        setAudioStarted(true);
      } catch {
        // autoplay restrictions are fine — user already clicked
      }
    }
    setStage(1);
  }

  // Allow keyboard entry too
  useEffect(() => {
    const handler = (e) => {
      if (stage === 0 && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        startExperience();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [stage]);

  return (
    <div
      className="min-h-screen w-full text-white"
      onClick={stage === 0 ? startExperience : undefined}
      style={{
        background:
          stage === 0
            ? "radial-gradient(circle at center, rgba(255,255,255,0.07), rgba(0,0,0,0.95) 60%)"
            : "#000000",
      }}
    >
      {/* ---------------- SPLASH ---------------- */}
      {stage === 0 && (
        <div className="min-h-screen flex flex-col items-center justify-center text-center px-6">
          <div className="relative flex items-center justify-center">
            {/* Smoke halo */}
            <div
              className="absolute w-[520px] h-[520px] max-w-[90vw] max-h-[90vw] rounded-full
                         opacity-0 animate-[smokeIn_1400ms_ease_forwards]"
              style={{
                background:
                  "radial-gradient(circle, rgba(255,255,255,0.25), rgba(255,255,255,0.1) 40%, rgba(255,255,255,0) 70%)",
                filter: "blur(28px)",
              }}
            />

            {/* Logo */}
            <img
              src={logoSrc}
              alt="TASE logo"
              className="relative z-10 w-[560px] max-w-[80vw]
                         opacity-0 animate-[fadeIn_1200ms_ease_forwards]"
            />
          </div>

          {/* BLACK + BOLD TEXT */}
          <div className="mt-8 text-black font-bold tracking-wide">
            CLICK ANYWHERE TO BEGIN
          </div>
        </div>
      )}

      {/* ---------------- WELCOME ---------------- */}
      {stage === 1 && (
        <div className="min-h-screen flex flex-col items-center justify-center text-center px-6">
          {/* Bigger logo */}
          <img
            src={logoSrc}
            alt="TASE logo"
            className="w-[300px] max-w-[75vw] mb-6
                       opacity-0 animate-[fadeIn_800ms_ease_forwards]"
          />

          <h1 className="text-5xl font-semibold mb-4">Welcome to TASE</h1>

          <p className="max-w-2xl text-base opacity-80 mb-10 leading-relaxed">
            A stock market at the intersection of fandom, finance, and digital engagement that brings fans closer to their favorite athletes while building wealth alongside them.
          </p>

          <div className="flex flex-col md:flex-row gap-4 w-full max-w-3xl justify-center">
            <ActionButton onClick={() => navigate("/athletes")}>
              TASE for Athletes
            </ActionButton>
            <ActionButton onClick={() => navigate("/investors")}>
              TASE for Investors
            </ActionButton>
          </div>

          <div className="mt-4 w-full max-w-3xl flex justify-center">
            <ActionButton onClick={() => navigate("/market")}>
              Explore Market
            </ActionButton>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes smokeIn {
          from { opacity: 0; transform: scale(0.92); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
}

function ActionButton({ children, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-full md:w-[360px] rounded-2xl bg-white text-black py-4
                 font-medium hover:opacity-90 transition"
    >
      {children}
    </button>
  );
}