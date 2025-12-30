import { useEffect, useMemo, useRef, useState } from "react";

export default function Splash({ onDone }) {
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState("");

  // Create the audio once
  const audioRef = useRef(null);

  // Preload logo from public/
  const logoSrc = "/branding/tase-logo.png";

  useEffect(() => {
    const a = new Audio("/branding/tase-ambience.mp3");
    a.loop = true;
    a.volume = 0.8;
    a.preload = "auto";
    audioRef.current = a;

    return () => {
      try {
        a.pause();
        a.currentTime = 0;
      } catch {}
    };
  }, []);

  // One input = start audio + leave splash
  const proceed = async () => {
    if (leaving) return;

    // Try to start audio (this is the best we can do for Safari)
    try {
      await audioRef.current?.play();
      setError("");
    } catch (e) {
      // If it fails, we still continue into the app
      setError("Audio could not autoplay on this device until a tap.");
    }

    setLeaving(true);
    setTimeout(() => onDone?.(), 700);
  };

  useEffect(() => {
    const onKeyDown = () => proceed();
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leaving]);

  return (
    <div
      className="fixed inset-0 z-[9999] bg-black overflow-hidden"
      onClick={proceed}
      role="button"
      tabIndex={0}
      onKeyDown={() => {}}
      aria-label="Splash screen - click to continue"
    >
      {/* SMOKE LAYER */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="smoke-layer" />
        <div className="smoke-layer smoke-layer-2" />
      </div>

      {/* CONTENT */}
      <div
        className={[
          "absolute inset-0 flex flex-col items-center justify-center text-white",
          leaving ? "opacity-0 scale-[0.99]" : "opacity-100 scale-100",
        ].join(" ")}
        style={{
          transition: "opacity 700ms ease, transform 700ms ease",
        }}
      >
        <img
          src={logoSrc}
          alt="TASE Logo"
          className="w-[78vw] max-w-[620px] h-auto select-none"
          style={{
            filter: "drop-shadow(0 30px 60px rgba(255,255,255,0.08))",
            animation: leaving ? "none" : "logoIn 900ms ease forwards",
            opacity: 0,
          }}
          onError={() =>
            setError("Logo failed to load. Check /public/branding/tase-logo.png")
          }
          draggable={false}
        />

        <div className="mt-8 text-sm text-white/90 tracking-wide">
          Click / tap to continue
        </div>

        <div className="mt-2 text-xs text-white/50">
          (Audio starts on your tap — Safari requires this.)
        </div>

        {error ? (
          <div className="mt-4 text-xs text-red-400">{error}</div>
        ) : null}
      </div>

      {/* Local styles (kept inside component for simplicity) */}
      <style>{`
        @keyframes logoIn {
          0%   { opacity: 0; transform: translateY(6px) scale(0.985); }
          100% { opacity: 1; transform: translateY(0px) scale(1); }
        }

        .smoke-layer{
          position:absolute;
          inset:-40%;
          background:
            radial-gradient(closest-side at 35% 45%, rgba(255,255,255,0.14), rgba(255,255,255,0) 60%),
            radial-gradient(closest-side at 65% 55%, rgba(255,255,255,0.10), rgba(255,255,255,0) 62%),
            radial-gradient(closest-side at 50% 70%, rgba(255,255,255,0.08), rgba(255,255,255,0) 64%);
          filter: blur(38px);
          opacity: 0.65;
          animation: drift1 10s ease-in-out infinite;
          transform: translate3d(0,0,0);
        }

        .smoke-layer-2{
          opacity: 0.45;
          filter: blur(48px);
          animation: drift2 14s ease-in-out infinite;
        }

        @keyframes drift1{
          0%   { transform: translate(-2%, -1%) scale(1.05); }
          50%  { transform: translate(2%, 1%) scale(1.10); }
          100% { transform: translate(-2%, -1%) scale(1.05); }
        }
        @keyframes drift2{
          0%   { transform: translate(2%, 1%) scale(1.08); }
          50%  { transform: translate(-2%, -1%) scale(1.12); }
          100% { transform: translate(2%, 1%) scale(1.08); }
        }
      `}</style>
    </div>
  );
}
