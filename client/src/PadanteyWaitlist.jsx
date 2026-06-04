/**
 * Padantey Academy — Waitlist Landing Page
 * Full-page website layout (no card).
 *
 * Setup:
 *   npm install ogl gsap
 *
 * Environment variable:
 *   VITE_API_URL=https://your-backend.com
 *
 * Place at: src/PadanteyWaitlist.jsx
 * Logo at:  public/logo.png
 * Tailwind optional — all styles are inline/CSS-in-JS.
 */

import { Renderer, Program, Mesh, Color, Triangle } from "ogl";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { apiBaseUrl } from "./constant";

// ─── WebGL Iridescence Background ────────────────────────────────────────────
const VERT = `
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position, 0, 1); }
`;
const FRAG = `
precision highp float;
uniform float uTime;
uniform vec3 uColor;
uniform vec3 uResolution;
uniform vec2 uMouse;
uniform float uAmplitude;
uniform float uSpeed;
varying vec2 vUv;
void main() {
  float mr = min(uResolution.x, uResolution.y);
  vec2 uv = (vUv.xy * 2.0 - 1.0) * uResolution.xy / mr;
  uv += (uMouse - vec2(0.5)) * uAmplitude;
  float d = -uTime * 0.5 * uSpeed;
  float a = 0.0;
  for (float i = 0.0; i < 8.0; ++i) { a += cos(i - d - a * uv.x); d += sin(uv.y * i + a); }
  d += uTime * 0.5 * uSpeed;
  vec3 col = vec3(cos(uv * vec2(d, a)) * 0.6 + 0.4, cos(a + d) * 0.5 + 0.5);
  col = cos(col * cos(vec3(d, a, 2.5)) * 0.5 + 0.5) * uColor;
  gl_FragColor = vec4(col, 1.0);
}
`;

function IridescenceBg({ color = [0.42, 0.32, 0.98], speed = 0.45, amplitude = 0.12 }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const renderer = new Renderer({ alpha: false, antialias: false });
    const gl = renderer.gl;
    gl.clearColor(0.02, 0.04, 0.12, 1);
    let prog;
    function resize() {
      renderer.setSize(el.offsetWidth, el.offsetHeight);
      if (prog) prog.uniforms.uResolution.value = new Color(gl.canvas.width, gl.canvas.height, gl.canvas.width / gl.canvas.height);
    }
    window.addEventListener("resize", resize);
    resize();
    const geo = new Triangle(gl);
    prog = new Program(gl, {
      vertex: VERT, fragment: FRAG,
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new Color(...color) },
        uResolution: { value: new Color(gl.canvas.width, gl.canvas.height, gl.canvas.width / gl.canvas.height) },
        uMouse: { value: new Float32Array([0.5, 0.5]) },
        uAmplitude: { value: amplitude },
        uSpeed: { value: speed },
      },
    });
    const mesh = new Mesh(gl, { geometry: geo, program: prog });
    let raf;
    const update = t => { raf = requestAnimationFrame(update); prog.uniforms.uTime.value = t * 0.001; renderer.render({ scene: mesh }); };
    raf = requestAnimationFrame(update);
    Object.assign(gl.canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", display: "block" });
    el.appendChild(gl.canvas);
    const onMove = e => {
      const r = el.getBoundingClientRect();
      prog.uniforms.uMouse.value[0] = (e.clientX - r.left) / r.width;
      prog.uniforms.uMouse.value[1] = 1 - (e.clientY - r.top) / r.height;
    };
    window.addEventListener("mousemove", onMove);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      if (el.contains(gl.canvas)) el.removeChild(gl.canvas);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);
  return <div ref={ref} style={{ position: "fixed", inset: 0, zIndex: 0 }} />;
}

// ─── SVG Underline ────────────────────────────────────────────────────────────
function SVGUnderline({ active }) {
  const pathRef = useRef(null);
  useEffect(() => {
    if (!pathRef.current || !active) return;
    const len = pathRef.current.getTotalLength();
    gsap.fromTo(pathRef.current,
      { strokeDasharray: len, strokeDashoffset: len },
      { strokeDashoffset: 0, duration: 1.2, ease: "power3.out", delay: 0.6 }
    );
  }, [active]);
  return (
    <svg viewBox="0 0 260 16" aria-hidden="true"
      style={{ position: "absolute", bottom: -5, left: "50%", transform: "translateX(-50%)", width: "108%", overflow: "visible", pointerEvents: "none" }}>
      <path ref={pathRef} d="M4,11 Q65,3 130,9 Q195,15 256,7" fill="none" stroke="url(#uGrad)" strokeWidth="3" strokeLinecap="round" />
      <defs>
        <linearGradient id="uGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#7EB8FF" />
          <stop offset="100%" stopColor="#C084FC" />
        </linearGradient>
      </defs>
    </svg>
  );
}

// ─── Floating Particles ───────────────────────────────────────────────────────
function Particles() {
  const dots = useRef(
    Array.from({ length: 22 }, (_, i) => ({
      id: i, x: Math.random() * 100, y: Math.random() * 100,
      r: 1.2 + Math.random() * 2.2, dur: 7 + Math.random() * 9,
      delay: Math.random() * 7, opacity: 0.08 + Math.random() * 0.18,
    }))
  ).current;
  return (
    <svg style={{ position: "fixed", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 1 }} aria-hidden="true">
      {dots.map(d => (
        <circle key={d.id} cx={`${d.x}%`} cy={`${d.y}%`} r={d.r} fill="white" opacity={d.opacity}>
          <animate attributeName="cy" values={`${d.y}%;${d.y - 7}%;${d.y}%`} dur={`${d.dur}s`} begin={`${d.delay}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values={`${d.opacity};${Math.min(d.opacity * 2.2, 0.5)};${d.opacity}`} dur={`${d.dur * 0.65}s`} begin={`${d.delay}s`} repeatCount="indefinite" />
        </circle>
      ))}
    </svg>
  );
}

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ show, success, message }) {
  return (
    <div style={{
      position: "fixed", bottom: 36, left: "50%",
      transform: `translateX(-50%) translateY(${show ? 0 : 90}px)`,
      opacity: show ? 1 : 0, transition: "all 0.5s cubic-bezier(0.34,1.56,0.64,1)",
      background: success ? "rgba(16,185,129,0.14)" : "rgba(239,68,68,0.14)",
      border: `1px solid ${success ? "rgba(16,185,129,0.45)" : "rgba(239,68,68,0.45)"}`,
      backdropFilter: "blur(24px)", borderRadius: 100, padding: "11px 28px",
      color: "#fff", fontSize: 13.5, fontWeight: 600, zIndex: 9999,
      pointerEvents: "none", whiteSpace: "nowrap",
      boxShadow: success ? "0 8px 40px rgba(16,185,129,0.22)" : "0 8px 40px rgba(239,68,68,0.22)",
    }}>{message}</div>
  );
}

// ─── Feature pill ─────────────────────────────────────────────────────────────
function Pill({ icon, text }) {
  return (
    <div style={{
      display: "inline-flex", alignItems: "center", gap: 8,
      background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
      borderRadius: 100, padding: "8px 18px", fontSize: 13, fontWeight: 500,
      color: "rgba(210,220,255,0.85)", backdropFilter: "blur(12px)",
      whiteSpace: "nowrap",
    }}>
      <span>{icon}</span> {text}
    </div>
  );
}

// ─── Stat chip ────────────────────────────────────────────────────────────────
function Stat({ val, label }) {
  return (
    <div style={{ textAlign: "center" }}>
      <div style={{ fontSize: "clamp(28px, 5vw, 44px)", fontWeight: 700, color: "#fff", letterSpacing: "-0.03em", lineHeight: 1 }}>{val}</div>
      <div style={{ fontSize: 12, color: "rgba(190,205,255,0.55)", marginTop: 5, fontWeight: 500, letterSpacing: "0.06em", textTransform: "uppercase" }}>{label}</div>
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function PadanteyWaitlist() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ show: false, success: false, message: "" });
  const [svgActive, setSvgActive] = useState(false);

  const heroRef = useRef(null);
  const badgeRef = useRef(null);
  const h1Ref = useRef(null);
  const subRef = useRef(null);
  const pillsRef = useRef(null);
  const formSectionRef = useRef(null);
  const statsRef = useRef(null);

  useEffect(() => {
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl
      .fromTo(badgeRef.current, { opacity: 0, y: -16 }, { opacity: 1, y: 0, duration: 0.6 })
      .fromTo(h1Ref.current, { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 0.8 }, "-=0.3")
      .fromTo(subRef.current, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6 }, "-=0.4")
      .fromTo(pillsRef.current, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6 }, "-=0.3")
      .fromTo(formSectionRef.current, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.65 }, "-=0.25")
      .fromTo(statsRef.current, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5 }, "-=0.2")
      .call(() => setSvgActive(true));
  }, []);

  function showToast(success, msg) {
    setToast({ show: true, success, message: msg });
    setTimeout(() => setToast(p => ({ ...p, show: false })), 4000);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) {
      showToast(false, "⚠️ Please fill in your name and email.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${apiBaseUrl}/waitlist`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: fullName, email, message: note }),
      });
      if (!res.ok) throw new Error(`${res.status}`);
      setSubmitted(true);
      showToast(true, "🎉 You're on the list!");
    } catch {
      showToast(false, "❌ Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const inp = {
    width: "100%", padding: "13px 18px",
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 12, color: "#fff", fontSize: 14.5,
    outline: "none", fontFamily: "inherit",
    transition: "border-color 0.2s, background 0.2s",
    boxSizing: "border-box",
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Outfit:wght@300;400;500;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        html, body, #root { min-height: 100%; }
        body { font-family: 'Outfit', sans-serif; background: #050a1a; color: #fff; -webkit-font-smoothing: antialiased; }
        ::placeholder { color: rgba(255,255,255,0.22); font-family: 'Outfit', sans-serif; }

        input:focus, textarea:focus {
          border-color: rgba(126,184,255,0.55) !important;
          background: rgba(255,255,255,0.1) !important;
          box-shadow: 0 0 0 4px rgba(126,184,255,0.07) !important;
        }
        textarea { resize: none; line-height: 1.65; }

        .join-btn {
          width: 100%; padding: 15px 24px;
          background: linear-gradient(130deg, #4F7DFF 0%, #9B5CF7 55%, #E879A8 100%);
          border: none; border-radius: 12px; color: #fff;
          font-size: 15px; font-weight: 700; cursor: pointer;
          font-family: 'Outfit', sans-serif; letter-spacing: 0.025em;
          box-shadow: 0 0 40px rgba(90,120,255,0.4), 0 4px 20px rgba(0,0,0,0.4);
          transition: transform 0.35s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.3s;
          display: flex; align-items: center; justify-content: center; gap: 10px;
          position: relative; overflow: hidden;
        }
        .join-btn::after {
          content: '';
          position: absolute; inset: 0;
          background: linear-gradient(130deg, transparent 0%, rgba(255,255,255,0.14) 50%, transparent 100%);
          transform: translateX(-200%);
          transition: transform 0.65s ease;
        }
        .join-btn:hover:not(:disabled)::after { transform: translateX(200%); }
        .join-btn:hover:not(:disabled) { transform: translateY(-3px) scale(1.015); box-shadow: 0 0 60px rgba(90,120,255,0.55), 0 14px 32px rgba(0,0,0,0.3); }
        .join-btn:active:not(:disabled) { transform: scale(0.98); }
        .join-btn:disabled { opacity: 0.55; cursor: wait; }

        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse-dot { 0%,100% { box-shadow: 0 0 0 0 rgba(80,210,130,0.7); } 50% { box-shadow: 0 0 0 6px rgba(80,210,130,0); } }
        @keyframes float-slow { 0%,100% { transform: translateY(0px); } 50% { transform: translateY(-10px); } }
        @keyframes fadeUp { from { opacity:0; transform: translateY(18px); } to { opacity:1; transform: translateY(0); } }
        @keyframes orb-breathe { 0%,100% { opacity: 0.28; transform: scale(1); } 50% { opacity: 0.45; transform: scale(1.12); } }
        @keyframes shimmer-line { 0% { transform: translateX(-100%); } 100% { transform: translateX(400%); } }

        .nav-link { color: rgba(255,255,255,0.5); text-decoration: none; font-size: 14px; font-weight: 500; transition: color 0.2s; }
        .nav-link:hover { color: #fff; }

        .divider-line {
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.1) 30%, rgba(255,255,255,0.1) 70%, transparent);
        }

        @media (max-width: 640px) {
          .stat-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .form-row { flex-direction: column !important; }
        }
      `}</style>

      {/* ── WebGL bg ── */}
      <IridescenceBg color={[0.4, 0.3, 0.96]} speed={0.42} amplitude={0.13} />

      {/* ── Vignette overlays ── */}
      <div style={{ position: "fixed", inset: 0, zIndex: 1, pointerEvents: "none",
        background: "linear-gradient(to bottom, rgba(5,10,26,0.55) 0%, transparent 30%, transparent 65%, rgba(5,10,26,0.7) 100%)" }} />
      <div style={{ position: "fixed", inset: 0, zIndex: 1, pointerEvents: "none",
        background: "radial-gradient(ellipse 80% 80% at 50% 50%, transparent 30%, rgba(0,0,0,0.5) 100%)" }} />

      {/* ── Decorative orbs ── */}
      <div style={{ position: "fixed", zIndex: 1, top: -180, left: -120, width: 480, height: 480, borderRadius: "50%", filter: "blur(90px)", background: "radial-gradient(circle, rgba(79,125,255,0.35) 0%, transparent 70%)", animation: "orb-breathe 8s ease-in-out infinite", pointerEvents: "none" }} />
      <div style={{ position: "fixed", zIndex: 1, bottom: -160, right: -100, width: 420, height: 420, borderRadius: "50%", filter: "blur(80px)", background: "radial-gradient(circle, rgba(168,85,247,0.3) 0%, transparent 70%)", animation: "orb-breathe 11s ease-in-out infinite reverse", pointerEvents: "none" }} />
      <div style={{ position: "fixed", zIndex: 1, top: "40%", right: -80, width: 260, height: 260, borderRadius: "50%", filter: "blur(60px)", background: "radial-gradient(circle, rgba(232,121,169,0.22) 0%, transparent 70%)", animation: "orb-breathe 7s ease-in-out infinite 2s", pointerEvents: "none" }} />

      {/* ── Particles ── */}
      <Particles />

      {/* ── Page wrapper ── */}
      <div style={{ position: "relative", zIndex: 10, minHeight: "100vh", display: "flex", flexDirection: "column" }}>

        {/* ── Nav ── */}
        <nav style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "22px clamp(20px, 5vw, 80px)",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
        }}>
          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <img
              src="/logo.png" alt="Padantey Academy"
              style={{ height: 136, width: 200, objectFit: "contain", filter: "drop-shadow(0 0 16px rgba(126,184,255,0.5)) brightness(1.05)" }}
              onError={e => { e.currentTarget.style.display = "none"; document.getElementById("logo-fallback").style.display = "flex"; }}
            />
            <div id="logo-fallback" style={{ display: "none", alignItems: "center", gap: 8 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg, #4F7DFF, #9B5CF7)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 18, color: "#fff" }}>P</div>
              <span style={{ fontWeight: 700, fontSize: 16, letterSpacing: "-0.01em" }}>Padantey <span style={{ color: "#7EB8FF" }}>Academy</span></span>
            </div>
          </div>

          {/* Nav links */}
          <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
            <a href="#waitlist" className="nav-link" style={{ display: "none" }}>Curriculum</a>
            <a href="#waitlist" className="nav-link">About</a>
            <a
              href="#waitlist"
              style={{
                padding: "8px 20px", borderRadius: 100,
                background: "rgba(255,255,255,0.09)",
                border: "1px solid rgba(255,255,255,0.14)",
                color: "#fff", fontSize: 13.5, fontWeight: 600,
                textDecoration: "none", backdropFilter: "blur(12px)",
                transition: "background 0.2s, border-color 0.2s",
                width:"140px"
              }}
              onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.15)"}
              onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.09)"}
            >
              Join Waitlist
            </a>
          </div>
        </nav>

        {/* ── Hero ── */}
        <section ref={heroRef} style={{
          flex: 1, display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center",
          textAlign: "center",
          marginTop:"-100px",
          padding: "80px clamp(20px, 6vw, 100px) 60px",
          maxWidth: 860, margin: "0 auto", width: "100%",
        }}>

          {/* Live badge */}
          <div ref={badgeRef} style={{ marginBottom: 28, opacity: 0 }}>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              background: "rgba(80,210,130,0.08)", border: "1px solid rgba(80,210,130,0.28)",
              borderRadius: 100, padding: "6px 16px",
              fontSize: 11, color: "rgba(140,240,170,0.9)", fontWeight: 700,
              letterSpacing: "0.1em",
            }}>
              <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#50D282", display: "inline-block", animation: "pulse-dot 1.9s ease-in-out infinite" }} />
              EARLY ACCESS — LIMITED SPOTS
            </div>
          </div>

          {/* Headline */}
          <h1
            ref={h1Ref}
            style={{
              fontFamily: "'Instrument Serif', serif",
              fontSize: "clamp(42px, 8.5vw, 88px)",
              fontWeight: 400, lineHeight: 1.08, letterSpacing: "-0.025em",
              color: "#fff", marginBottom: 28, opacity: 0,
            }}
          >
            Learn.{" "}
            <span style={{ position: "relative", display: "inline-block" }}>
              Build.
              <SVGUnderline active={svgActive} />
            </span>
            <br />
            <em style={{ fontStyle: "italic", color: "rgba(200,215,255,0.75)" }}>Grow</em>{" "}
            <span style={{ background: "linear-gradient(110deg, #7EB8FF, #C084FC, #F472B6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
              with Padantey.
            </span>
          </h1>

          {/* Sub */}
          <p
            ref={subRef}
            style={{ color: "rgba(195,210,255,0.55)", fontSize: "clamp(15px, 2.2vw, 18px)", lineHeight: 1.75, maxWidth: 540, marginBottom: 36, opacity: 0 }}
          >
            A new era of technical education — built for builders who want to learn fast, ship real projects, and grow with a world-class community.
          </p>

          {/* Feature pills */}
          <div ref={pillsRef} style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center", marginBottom: 52, opacity: 0 }}>
            <Pill icon="🎓" text="World-class Instructors" />
            <Pill icon="⚡" text="Project-based Learning" />
            <Pill icon="🌐" text="Global Community" />
            <Pill icon="📜" text="Verified Certificates" />
          </div>

          {/* ── Waitlist form ── */}
          <div id="waitlist" ref={formSectionRef} style={{
            width: "100%", maxWidth: 520,
            background: "rgba(255,255,255,0.038)",
            backdropFilter: "blur(40px) saturate(160%)",
            WebkitBackdropFilter: "blur(40px) saturate(160%)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 20,
            padding: "clamp(24px, 4vw, 36px) clamp(20px, 4vw, 36px)",
            position: "relative", overflow: "hidden",
            boxShadow: "0 24px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)",
            opacity: 0,
          }}>
            {/* Top shimmer bar */}
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, overflow: "hidden" }}>
              <div style={{ width: "35%", height: "100%", background: "linear-gradient(90deg, transparent, rgba(180,210,255,0.85), transparent)", animation: "shimmer-line 5s ease-in-out infinite" }} />
            </div>

            {!submitted ? (
              <>
                <p style={{ fontSize: 13, fontWeight: 600, color: "rgba(180,200,255,0.5)", letterSpacing: "0.07em", textTransform: "uppercase", marginBottom: 20, textAlign: "left" }}>
                  Reserve your spot
                </p>
                <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div className="form-row" style={{ display: "flex", gap: 12 }}>
                    <input type="text" placeholder="Full name *" value={fullName} onChange={e => setFullName(e.target.value)} style={inp} />
                    <input type="email" placeholder="Email address *" value={email} onChange={e => setEmail(e.target.value)} style={inp} />
                  </div>
                  <textarea rows={2} placeholder="What do you hope to build? (optional)" value={note} onChange={e => setNote(e.target.value)} style={inp} />
                  <button type="submit" disabled={loading} className="join-btn" style={{ marginTop: 4 }}>
                    {loading ? (
                      <>
                        <span style={{ width: 15, height: 15, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite", display: "inline-block" }} />
                        Securing your spot…
                      </>
                    ) : (
                      <>
                        Join the Waitlist
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <path d="M3 8h10M9 4l4 4-4 4" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </>
                    )}
                  </button>
                  <p style={{ textAlign: "center", color: "rgba(255,255,255,0.2)", fontSize: 12, marginTop: 2, letterSpacing: "0.01em" }}>
                    🔒 No spam. Unsubscribe anytime.
                  </p>
                </form>
              </>
            ) : (
              <div style={{
                textAlign: "center", padding: "24px 12px",
                animation: "fadeUp 0.55s cubic-bezier(0.22,1,0.36,1) both",
              }}>
                <div style={{
                  width: 56, height: 56, borderRadius: "50%",
                  background: "linear-gradient(135deg, #50D282, #38B2E8)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 24, margin: "0 auto 16px",
                  boxShadow: "0 0 36px rgba(80,210,130,0.45)",
                  animation: "float-slow 4s ease-in-out infinite",
                }}>✓</div>
                <p style={{ fontWeight: 700, fontSize: 18, marginBottom: 8, fontFamily: "'Instrument Serif', serif", letterSpacing: "-0.01em" }}>
                  You're on the list!
                </p>
                <p style={{ color: "rgba(200,215,255,0.5)", fontSize: 14, lineHeight: 1.75 }}>
                  We'll reach out when early access opens.<br />
                  Welcome to <strong style={{ color: "rgba(200,215,255,0.8)" }}>Padantey Academy.</strong>
                </p>
              </div>
            )}
          </div>

          {/* ── Stats row ── */}
          <div ref={statsRef} style={{ marginTop: 60, opacity: 0, width: "100%" }}>
            <div className="divider-line" style={{ marginBottom: 40 }} />
            <div className="stat-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 32, maxWidth: 560, margin: "0 auto" }}>
              <Stat val="50" label="Early Spots" />
              <Stat val="Asar 1 " label="Launch Date" />
              <Stat val="100%" label="Transparent" />
            </div>
          </div>
        </section>

        {/* ── Footer ── */}
        <footer style={{
          borderTop: "1px solid rgba(255,255,255,0.06)",
          padding: "22px clamp(20px, 5vw, 80px)",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          flexWrap: "wrap", gap: 12,
        }}>
          <p style={{ color: "rgba(255,255,255,0.18)", fontSize: 12.5, letterSpacing: "0.02em" }}>
            © {new Date().getFullYear()} Padantey Academy · All rights reserved
          </p>
          <div style={{ display: "flex", gap: 24 }}>
            {["Privacy", "Terms", "Contact"].map(l => (
              <a key={l} href="#" style={{ color: "rgba(255,255,255,0.22)", fontSize: 12.5, textDecoration: "none", transition: "color 0.2s" }}
                onMouseEnter={e => e.currentTarget.style.color = "rgba(255,255,255,0.6)"}
                onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.22)"}
              >{l}</a>
            ))}
          </div>
        </footer>
      </div>

      <Toast show={toast.show} success={toast.success} message={toast.message} />
    </>
  );
}