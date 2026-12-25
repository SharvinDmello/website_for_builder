"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Shield, Clock, Cpu, HardHat, Award, Building2, Users } from "lucide-react";

const FadeIn = ({ children, delay = 0, duration = 600 }) => {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay]);
  return (
    <div style={{
      opacity: visible ? 1 : 0,
      transform: visible ? "translateY(0)" : "translateY(20px)",
      transition: `opacity ${duration}ms ease, transform ${duration}ms ease`,
    }}>
      {children}
    </div>
  );
};

export default function HeroSection({ visible }) {
  if (!visible) return null;

  return (
    <section id="hero" style={{ position: "relative", zIndex: 2, width: "100%", minHeight: "100vh", overflow: "hidden", display: "flex", flexDirection: "column", background: "#060a12" }}>
      <style>{`
        @keyframes heroMarquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }

        /* Full-bleed background */
        .hero-bg { position: absolute; inset: 0; z-index: 0; }

        /* Smooth left-side dark gradient shade behind text */
        .hero-left-scrim {
          position: absolute;
          inset: 0;
          z-index: 1;
          pointer-events: none;
          background: linear-gradient(
            90deg,
            rgba(0, 0, 0, 0.68) 0%,
            rgba(0, 0, 0, 0.45) 35%,
            rgba(0, 0, 0, 0.15) 55%,
            rgba(0, 0, 0, 0.00) 75%
          );
        }
        @media (max-width: 1024px) {
          .hero-left-scrim {
            background: linear-gradient(
              180deg,
              rgba(0, 0, 0, 0.70) 0%,
              rgba(0, 0, 0, 0.45) 50%,
              rgba(0, 0, 0, 0.15) 80%,
              rgba(0, 0, 0, 0.00) 100%
            );
          }
        }

        /* ── Two-column split ── */
        .hero-body {
          position: relative;
          z-index: 2;
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          padding: 84px 2% 20px 2%;
          box-sizing: border-box;
          gap: 0;
        }

        /* LEFT: flush to left edge */
        .hero-left {
          flex: 0 0 46%;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          padding-left: 1%;
        }

        /* RIGHT: flush to right edge */
        .hero-right {
          flex: 0 0 44%;
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
          align-items: flex-end;
          padding-right: 1%;
        }

        /* Stat card on right */
        .hero-stat-card {
          width: 100%;
          max-width: 420px;
          background: rgba(6, 10, 18, 0.72);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          border: 1px solid rgba(255,255,255,0.14);
          border-radius: 1.35rem;
          padding: 1.5rem 1.75rem;
          box-shadow: 0 16px 40px rgba(0,0,0,0.45);
        }

        /* Feature grid on right */
        .hero-feat-grid {
          width: 100%;
          max-width: 420px;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 0.75rem;
          align-items: stretch;
        }
        .hero-feat-item {
          background: rgba(6,10,18,0.70);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 1rem;
          padding: 0.85rem 0.35rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100%;
          min-height: 105px;
          box-sizing: border-box;
          gap: 6px;
          transition: border-color 0.25s;
        }
        .hero-feat-item:hover { border-color: rgba(245,158,11,0.55); }
        .hero-feat-icon {
          width: 40px; height: 40px;
          border-radius: 50%;
          background: rgba(245,158,11,0.15);
          border: 1px solid rgba(245,158,11,0.4);
          display: flex; align-items: center; justify-content: center;
          color: #f59e0b;
        }
        .hero-feat-label {
          font-size: 0.62rem;
          font-weight: 700;
          color: rgba(255,255,255,0.85);
          text-align: center;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          line-height: 1.3;
          white-space: pre-line;
        }

        /* Stat row inside card */
        .stat-row {
          display: flex;
          gap: 1.5rem;
          flex-wrap: wrap;
        }
        .stat-col { flex: 1; min-width: 80px; }
        .stat-num {
          font-size: 1.75rem; font-weight: 900;
          color: #f59e0b;
          line-height: 1;
          text-shadow: 0 0 14px rgba(245,158,11,0.4);
        }
        .stat-lbl {
          font-size: 0.7rem; font-weight: 700;
          color: rgba(255,255,255,0.78);
          letter-spacing: 0.07em;
          text-transform: uppercase;
          margin-top: 3px;
        }

        /* Bottom category strip */
        .hero-cats {
          position: relative; z-index: 2;
          width: 100%;
          padding: 0 2%;
          box-sizing: border-box;
        }
        .category-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1rem;
        }
        .category-card {
          background: rgba(6,10,18,0.70);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 1.2rem;
          padding: 0.95rem 1.2rem;
          display: flex; align-items: center; gap: 0.9rem;
          transition: transform 0.3s, border-color 0.3s;
        }
        .category-card:hover { transform: translateY(-3px); border-color: rgba(245,158,11,0.5); }
        .category-thumb {
          width: 52px; height: 52px; border-radius: 50%;
          overflow: hidden; position: relative; flex-shrink: 0;
          border: 2px solid rgba(245,158,11,0.4);
        }
        .category-title {
          font-size: 0.82rem; font-weight: 800;
          color: #f59e0b;
          letter-spacing: 0.08em; text-transform: uppercase;
        }
        .category-desc { font-size: 0.73rem; color: rgba(255,255,255,0.68); line-height: 1.3; margin-top: 2px; }

        /* Marquee */
        .hero-marquee {
          position: relative; z-index: 2;
          overflow: hidden; white-space: nowrap;
          border-top: 1px solid rgba(255,255,255,0.08);
          background: rgba(4,6,10,0.80);
          backdrop-filter: blur(10px);
          padding: 12px 0; margin-top: 20px;
          pointer-events: none;
        }

        /* ── Responsive ── */
        @media (max-width: 1024px) {
          .hero-body {
            flex-direction: column;
            align-items: flex-start;
            padding-top: 100px;
            padding-left: 4%;
            padding-right: 4%;
            gap: 1.5rem;
          }
          .hero-left { flex: none; width: 100%; padding-left: 0; }
          .hero-right { flex: none; width: 100%; align-items: flex-start; padding-right: 0; }
          .hero-stat-card { max-width: 100%; }
          .hero-feat-grid { max-width: 100%; grid-template-columns: repeat(4, 1fr); gap: 0.5rem; }
          .category-grid { grid-template-columns: repeat(2, 1fr); gap: 0.85rem; }
        }
        @media (max-width: 768px) {
          .hero-body {
            padding: 110px 4% 20px 4% !important;
            align-items: center !important;
          }
          .hero-left {
            margin-top: 0 !important;
            align-items: center !important;
            text-align: center !important;
            width: 100% !important;
          }
          .hero-left > div {
            margin-top: 0 !important;
            display: flex !important;
            flex-direction: column !important;
            align-items: center !important;
            text-align: center !important;
            width: 100% !important;
          }
          .hero-brand-block {
            flex-direction: column !important;
            align-items: center !important;
            justify-content: center !important;
            text-align: center !important;
            width: 100% !important;
            gap: 12px !important;
          }
          .hero-brand-block > div {
            align-items: center !important;
            justify-content: center !important;
            text-align: center !important;
            width: 100% !important;
          }
          .hero-title {
            text-align: center !important;
            white-space: normal !important;
            font-size: clamp(1.4rem, 6.2vw, 2.2rem) !important;
            margin-bottom: 8px !important;
            width: 100% !important;
          }
          .hero-tagline {
            text-align: center !important;
            font-size: clamp(0.75rem, 3.2vw, 1rem) !important;
            margin-bottom: 20px !important;
            width: 100% !important;
            white-space: normal !important;
          }
          .hero-subcontent {
            padding-left: 0 !important;
            width: 100% !important;
            display: flex !important;
            flex-direction: column !important;
            align-items: center !important;
            text-align: center !important;
          }
          .hero-desc {
            text-align: center !important;
            margin: 0 auto 24px auto !important;
          }
          .hero-right {
            align-items: center !important;
            width: 100% !important;
          }
          .hero-feat-grid {
            max-width: 100% !important;
            grid-template-columns: repeat(4, 1fr) !important;
            gap: 0.4rem !important;
            align-items: stretch !important;
          }
          .hero-feat-item {
            min-height: 98px !important;
            height: 100% !important;
            padding: 0.75rem 0.2rem !important;
            justify-content: center !important;
            box-sizing: border-box !important;
          }
          .hero-feat-label {
            font-size: 0.58rem !important;
            line-height: 1.25 !important;
          }
          .category-grid { grid-template-columns: 1fr; }
          .stat-row { gap: 1rem; }
        }
      `}</style>

      {/* ── Background image ── */}
      <div className="hero-bg">
        <Image
          src="/videos/image.png"
          alt="Your Company Background"
          fill
          priority
          quality={75}
          sizes="100vw"
          style={{ objectFit: "cover", objectPosition: "center top" }}
        />
      </div>

      {/* Light black shade behind text on the left */}
      <div className="hero-left-scrim" />

      {/* ── Main two-column body ── */}
      <div className="hero-body">

        {/* LEFT: Text content */}
        <div className="hero-left">
          {/* Top Title & Logo Row shifted higher up */}
          <div style={{ marginTop: "-40px", marginBottom: "28px" }}>
            <FadeIn delay={150}>
              <div className="hero-brand-block" style={{ display: "inline-flex", alignItems: "center", gap: "22px" }}>
                {/* Pure White Blur Background Light Aura */}
                <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <div style={{
                    position: "absolute",
                    inset: "-20px",
                    borderRadius: "50%",
                    background: "radial-gradient(circle, rgba(255, 255, 255, 0.85) 0%, rgba(255, 255, 255, 0.45) 45%, transparent 75%)",
                    filter: "blur(22px)",
                    pointerEvents: "none",
                  }} />
                  <Image
                    src="/images/logo_design.png"
                    alt="Your Company Logo"
                    width={220}
                    height={220}
                    style={{
                      width: "clamp(150px, 24vw, 240px)",
                      height: "auto",
                      objectFit: "contain",
                      position: "relative",
                      zIndex: 1,
                      filter: "brightness(1.35) drop-shadow(0 0 20px rgba(255, 255, 255, 1)) drop-shadow(0 0 45px rgba(255, 255, 255, 0.85))",
                    }}
                    priority
                  />
                </div>

                {/* Title + Tagline column aligned vertically */}
                <div style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
                  <h1 className="hero-title" style={{
                    fontFamily: "var(--font-syne)",
                    fontSize: "clamp(2rem, 4.2vw, 3.8rem)",
                    fontWeight: 900,
                    letterSpacing: "-0.02em",
                    lineHeight: 1.05,
                    margin: 0,
                    color: "#ffffff",
                    whiteSpace: "nowrap",
                    textShadow: "0 2px 10px rgba(0,0,0,0.9), 0 4px 28px rgba(0,0,0,0.7)",
                  }}>
                    YOUR <span style={{ color: "#f59e0b", textShadow: "0 2px 10px rgba(0,0,0,0.9), 0 0 25px rgba(245,158,11,0.6)" }}>COMPANY</span>
                  </h1>

                  <p className="hero-tagline" style={{
                    fontSize: "clamp(0.95rem, 1.35vw, 1.35rem)",
                    fontStyle: "italic",
                    color: "rgba(255, 255, 255, 0.95)",
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    marginTop: "6px",
                    marginBottom: 0,
                    fontWeight: 700,
                    textAlign: "left",
                    textShadow: "0 1px 8px rgba(0,0,0,0.95)",
                    whiteSpace: "nowrap"
                  }}>
                    <span style={{ color: "#f59e0b", fontStyle: "italic" }}>BUILDING TODAY</span> <span style={{ color: "rgba(255,255,255,0.4)", fontStyle: "normal", margin: "0 4px" }}>|</span> CREATING TOMORROW
                  </p>
                </div>
              </div>
            </FadeIn>
          </div>

          <div className="hero-subcontent" style={{ paddingLeft: "0" }}>

            {/* Description */}
            <FadeIn delay={350}>
              <p className="hero-desc" style={{
                fontSize: "clamp(15px, 1.5vw, 19px)",
                fontStyle: "italic",
                color: "rgba(255, 255, 255, 0.95)",
                lineHeight: 1.7,
                fontWeight: 600,
                maxWidth: "480px",
                marginBottom: "28px",
                textShadow: "0 1px 8px rgba(0,0,0,0.95), 0 2px 20px rgba(0,0,0,0.8)",
              }}>
                &ldquo;A trusted construction company in Your City, known for <span style={{ color: "#f59e0b", fontStyle: "italic", fontWeight: 700 }}>Quality and Unique Construction.</span>&rdquo;
              </p>
            </FadeIn>

            {/* CTA */}
            <FadeIn delay={470}>
              <Link href="/projects" style={{
                display: "inline-flex", alignItems: "center", gap: "10px",
                height: "50px", padding: "0 36px",
                background: "linear-gradient(135deg, #d97706 0%, #f59e0b 50%, #fbbf24 100%)",
                color: "#1a0f00", borderRadius: "9999px",
                fontSize: "12px", fontWeight: 900, letterSpacing: "0.15em",
                textTransform: "uppercase", textDecoration: "none",
                boxShadow: "0 6px 24px rgba(245,158,11,0.55)",
                transition: "transform 0.25s, box-shadow 0.25s",
              }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 32px rgba(245,158,11,0.75)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 6px 24px rgba(245,158,11,0.55)"; }}
              >
                Our Projects <ArrowRight size={15} />
              </Link>
            </FadeIn>
          </div>
        </div>

        {/* RIGHT: Stats card + Feature icons */}
        <div className="hero-right">

          {/* Stats card */}
          <FadeIn delay={300} duration={700}>
            <div className="hero-stat-card">
              <div style={{ fontSize: "0.7rem", fontWeight: 800, color: "#f59e0b", letterSpacing: "0.18em", textTransform: "uppercase", marginBottom: "1rem", opacity: 0.9 }}>
                Our Track Record
              </div>
              <div className="stat-row">
                <div className="stat-col">
                  <div className="stat-num">00+</div>
                  <div className="stat-lbl">Years of Trust</div>
                </div>
                <div className="stat-col">
                  <div className="stat-num">00+</div>
                  <div className="stat-lbl">Projects Done</div>
                </div>
                <div className="stat-col">
                  <div className="stat-num">00+</div>
                  <div className="stat-lbl">Skilled Workers</div>
                </div>
                <div className="stat-col">
                  <div className="stat-num">00+</div>
                  <div className="stat-lbl">Engineers</div>
                </div>
              </div>
            </div>
          </FadeIn>

          {/* Feature icons grid */}
          <FadeIn delay={500} duration={700}>
            <div className="hero-feat-grid">
              {[
                { icon: <Shield size={18} />, label: "Quality\nConstruction" },
                { icon: <Clock size={18} />, label: "On Time\nDelivery" },
                { icon: <Cpu size={18} />, label: "Modern\nTechnology" },
                { icon: <HardHat size={18} />, label: "Safety\nFirst" },
              ].map((f, i) => (
                <div key={i} className="hero-feat-item">
                  <div className="hero-feat-icon">{f.icon}</div>
                  <div className="hero-feat-label">{f.label}</div>
                </div>
              ))}
            </div>
          </FadeIn>
        </div>
      </div>

      {/* ── Category Cards ── */}
      <div className="hero-cats">
        <FadeIn delay={650}>
          <div className="category-grid">
            <div className="category-card">
              <div className="category-thumb">
                <Image src="/images/project-luxury-home.png" alt="Residential" fill sizes="60px" style={{ objectFit: "cover" }} />
              </div>
              <div>
                <div className="category-title">RESIDENTIAL</div>
                <div className="category-desc">Crafting beautiful homes built to last.</div>
              </div>
            </div>
            <div className="category-card">
              <div className="category-thumb">
                <Image src="/images/project-commercial.png" alt="Commercial" fill sizes="60px" style={{ objectFit: "cover" }} />
              </div>
              <div>
                <div className="category-title">COMMERCIAL</div>
                <div className="category-desc">Modern spaces for business &amp; growth.</div>
              </div>
            </div>
            <div className="category-card">
              <div className="category-thumb">
                <Image src="/images/about-construction-dark.png" alt="Industrial" fill sizes="60px" style={{ objectFit: "cover" }} />
              </div>
              <div>
                <div className="category-title">INDUSTRIAL</div>
                <div className="category-desc">Strong foundations for a stronger future.</div>
              </div>
            </div>
            <div className="category-card">
              <div className="category-thumb">
                <Image src="/images/project-villa.png" alt="Infrastructure" fill sizes="60px" style={{ objectFit: "cover" }} />
              </div>
              <div>
                <div className="category-title">INFRASTRUCTURE</div>
                <div className="category-desc">Building the infra of tomorrow.</div>
              </div>
            </div>
          </div>
        </FadeIn>
      </div>

      {/* ── Marquee ── */}
      <div className="hero-marquee">
        <div style={{ display: "inline-flex", alignItems: "center", animation: "heroMarquee 25s linear infinite", width: "max-content" }}>
          {[...Array(8)].map((_, i) => (
            <div key={i} style={{ display: "inline-flex", alignItems: "center", gap: "1.25rem", paddingRight: "1.25rem", fontStyle: "italic", fontSize: "12px", fontWeight: 800, letterSpacing: "0.22em", textTransform: "uppercase" }}>
              <span style={{ color: "#f59e0b" }}>BUILDING DREAMS</span>
              <span style={{ color: "rgba(255,255,255,0.35)", fontStyle: "normal" }}>|</span>
              <span style={{ color: "#f59e0b" }}>CREATING LANDMARKS</span>
              <span style={{ color: "rgba(255,255,255,0.35)", fontStyle: "normal" }}>|</span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "8px", color: "#ffffff" }}>
                <Image src="/images/logo_design.png" alt="" width={22} height={22} style={{ width: "22px", height: "auto", objectFit: "contain", verticalAlign: "middle" }} />
                <span>YOUR <span style={{ color: "#f59e0b" }}>COMPANY</span></span>
              </span>
              <span style={{ color: "rgba(255,255,255,0.35)", fontStyle: "normal" }}>|</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
