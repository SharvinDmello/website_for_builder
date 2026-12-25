"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export default function Navbar({ visible = true }) {
  const pathname = usePathname();
  // true = over light hero bg → use dark text; false = over dark sections → use white text
  const [onLight, setOnLight] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("hero");
    if (!hero) {
      setOnLight(false);
      return;
    }
    const handle = () => {
      const heroBottom = hero.getBoundingClientRect().bottom;
      setOnLight(heroBottom > 80); // still inside hero viewport area
    };
    handle();
    window.addEventListener("scroll", handle, { passive: true });
    return () => window.removeEventListener("scroll", handle);
  }, [pathname]);

  if (!visible) return null;

  const navItems = [
    { label: "About", href: "/#about" },
    { label: "Projects", href: "/projects" },
    { label: "Login", href: "/admin" },
  ];

  // Color tokens — YOUR COMPANY is always white/gold; nav links are BLACK on hero, WHITE on dark sections
  const logoColor      = "#ffffff";
  const subColor       = "#f59e0b";
  const linkColor      = onLight ? "#0f1420" : "rgba(255,255,255,0.92)";
  const activeColor    = onLight ? "#92400e" : "#f59e0b";
  const hoverColor     = onLight ? "#000000" : "#ffffff";
  const hamburgerColor = onLight ? "#0f1420" : "#ffffff";

  return (
    <header style={{
      position: "fixed",
      top: "14px",
      left: 0,
      right: 0,
      zIndex: 50,
      display: "flex",
      justifyContent: "center",
      padding: "0 10px",   // minimal side padding — near screen edges
      pointerEvents: "none",
    }}>
      <style>{`
        .nav-pill {
          width: 100%;
          max-width: 100%;
          height: 64px;
          display: grid;
          grid-template-columns: auto 1fr auto;
          align-items: center;
          padding: 0 20px;
          box-sizing: border-box;
          background: transparent;
          border: none;
          border-radius: 0;
          pointer-events: auto;
          box-shadow: none;
        }
        .nav-left  { display: flex; align-items: center; justify-content: flex-start; }
        .nav-center { display: flex; align-items: center; justify-content: center; gap: 44px; }
        .nav-right { display: flex; align-items: center; justify-content: flex-end; }
        .nav-mobile { display: none; }

        @media (max-width: 1024px) {
          .nav-pill {
            display: flex;
            height: 58px;
            padding: 0 12px;
            background: transparent;
            border: none;
            box-shadow: none;
          }
          .nav-left, .nav-center, .nav-right { display: none; }
          .nav-mobile {
            display: flex;
            width: 100%;
            align-items: center;
            justify-content: space-between;
          }
        }
      `}</style>

      <nav className="nav-pill">

        {/* ── Desktop Left: Logo flush to left edge ── */}
        <div className="nav-left">
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: "10px", textDecoration: "none" }}>
            <div style={{ position: "relative", width: "60px", height: "60px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Image
                src="/images/logo_design.png"
                alt="Your Company"
                width={60}
                height={60}
                style={{ width: "60px", height: "auto", objectFit: "contain", filter: "brightness(1.3) drop-shadow(0 0 10px rgba(255, 255, 255, 0.9))" }}
                priority
              />
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "18px", fontWeight: 900, fontStyle: "italic", color: logoColor, letterSpacing: "0.10em", textTransform: "uppercase", lineHeight: 1.1, transition: "color 0.35s" }}>
                YOUR <span style={{ color: subColor }}>COMPANY</span>
              </span>
            </div>
          </Link>
        </div>

        {/* ── Desktop Center: Nav Links as Full Yellow Buttons ── */}
        <div className="nav-center" style={{ gap: "12px" }}>
          {navItems.map(({ label, href }) => {
            return (
              <Link key={label} href={href} style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                height: "40px",
                padding: "0 24px",
                background: "linear-gradient(135deg, #d97706 0%, #f59e0b 60%, #fbbf24 100%)",
                color: "#1a0f00",
                borderRadius: "9999px",
                fontSize: "11px",
                fontWeight: 800,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                textDecoration: "none",
                boxShadow: "0 4px 16px rgba(245,158,11,0.45)",
                transition: "transform 0.2s, box-shadow 0.2s",
                whiteSpace: "nowrap",
              }}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = "translateY(-2px)";
                  e.currentTarget.style.boxShadow = "0 6px 22px rgba(245,158,11,0.65)";
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = "none";
                  e.currentTarget.style.boxShadow = "0 4px 16px rgba(245,158,11,0.45)";
                }}
              >
                {label}
              </Link>
            );
          })}
        </div>

        {/* ── Desktop Right: CTA flush to right edge ── */}
        <div className="nav-right">
          <Link href="/contact" style={{
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            height: "40px", padding: "0 26px",
            background: "linear-gradient(135deg, #d97706 0%, #f59e0b 60%, #fbbf24 100%)",
            color: "#1a0f00", borderRadius: "9999px",
            fontSize: "11px", fontWeight: 800, letterSpacing: "0.14em",
            textTransform: "uppercase", textDecoration: "none",
            boxShadow: "0 4px 16px rgba(245,158,11,0.45)",
            transition: "transform 0.2s, box-shadow 0.2s",
            whiteSpace: "nowrap",
          }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 6px 22px rgba(245,158,11,0.65)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 4px 16px rgba(245,158,11,0.45)"; }}
          >
            Contact Us
          </Link>
        </div>

        {/* ── Mobile: Logo+Name left, Hamburger right ── */}
        <div className="nav-mobile">
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: "9px", textDecoration: "none" }}>
            <div style={{ position: "relative", width: "48px", height: "48px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Image
                src="/images/logo_design.png"
                alt="Your Company"
                width={48}
                height={48}
                style={{ width: "48px", height: "auto", objectFit: "contain", filter: "brightness(1.3) drop-shadow(0 0 8px rgba(255, 255, 255, 0.9))" }}
                priority
              />
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "14px", fontWeight: 900, fontStyle: "italic", color: logoColor, letterSpacing: "0.09em", textTransform: "uppercase", lineHeight: 1.1, transition: "color 0.35s" }}>
                YOUR <span style={{ color: subColor }}>COMPANY</span>
              </span>
            </div>
          </Link>

          {/* Hamburger — color matches bg */}
          <button
            aria-label="Open menu"
            style={{ background: "none", border: "none", cursor: "pointer", padding: "6px", display: "flex", flexDirection: "column", gap: "5px", pointerEvents: "auto" }}
            onClick={() => {
              const m = document.getElementById("mob-menu");
              if (m) m.style.display = m.style.display === "flex" ? "none" : "flex";
            }}
          >
            <span style={{ display: "block", width: "22px", height: "2px", background: hamburgerColor, borderRadius: "2px", transition: "background 0.35s" }} />
            <span style={{ display: "block", width: "22px", height: "2px", background: hamburgerColor, borderRadius: "2px", transition: "background 0.35s" }} />
            <span style={{ display: "block", width: "22px", height: "2px", background: hamburgerColor, borderRadius: "2px", transition: "background 0.35s" }} />
          </button>

          {/* Dropdown */}
          <div id="mob-menu" style={{
            display: "none",
            position: "fixed",
            top: "80px",
            left: "10px",
            right: "10px",
            background: "rgba(8,10,18,0.97)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            border: "1px solid rgba(255,255,255,0.13)",
            borderRadius: "1.25rem",
            padding: "1.25rem",
            flexDirection: "column",
            gap: "0.5rem",
            zIndex: 100,
            boxShadow: "0 20px 50px rgba(0,0,0,0.7)",
          }}>
            {navItems.map(({ label, href }) => (
              <Link key={label} href={href}
                onClick={() => { const m = document.getElementById("mob-menu"); if (m) m.style.display = "none"; }}
                style={{
                  display: "block",
                  color: "rgba(255,255,255,0.88)",
                  textDecoration: "none",
                  fontSize: "14px",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  padding: "0.65rem 0.5rem",
                  borderBottom: "1px solid rgba(255,255,255,0.08)",
                }}
              >
                {label}
              </Link>
            ))}
            <Link href="/contact"
              onClick={() => { const m = document.getElementById("mob-menu"); if (m) m.style.display = "none"; }}
              style={{
                display: "flex", alignItems: "center", justifyContent: "center",
                height: "44px", marginTop: "0.5rem",
                background: "linear-gradient(135deg, #d97706 0%, #f59e0b 60%, #fbbf24 100%)",
                color: "#1a0f00", borderRadius: "0.85rem",
                fontSize: "12px", fontWeight: 800, letterSpacing: "0.12em",
                textTransform: "uppercase", textDecoration: "none",
              }}
            >
              Contact Us
            </Link>
          </div>
        </div>

      </nav>
    </header>
  );
}
