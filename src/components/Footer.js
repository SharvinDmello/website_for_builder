"use client";

import { useSettings } from "@/hooks/useSettings";
import { InstagramIcon, LinkedinIcon } from "@/components/Icons";

export default function Footer() {
  const settings = useSettings();

  return (
    <footer className="footer-compact" style={{
      position: "relative",
      zIndex: 10,
      width: "100%",
      padding: "1.5rem 1.5rem",
      background: "rgba(4, 6, 12, 0.85)",
      backdropFilter: "blur(12px)",
      WebkitBackdropFilter: "blur(12px)",
      borderTop: "1px solid rgba(255, 255, 255, 0.08)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: "0.5rem",
      textAlign: "center",
      boxSizing: "border-box",
    }}>
      {/* Brand Name */}
      <div style={{
        fontFamily: "var(--font-heading)",
        fontSize: "1.2rem",
        fontWeight: 900,
        letterSpacing: "0.14em",
        textTransform: "uppercase",
        background: "linear-gradient(135deg, #d97706 0%, #f59e0b 60%, #fbbf24 100%)",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        backgroundClip: "text",
      }}>
        {settings?.companyName || "YOUR COMPANY"}
      </div>

      {/* Social Links (if any) */}
      {(settings?.socialInstagram || settings?.socialLinkedin) && (
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", margin: "0.2rem 0" }}>
          {settings?.socialInstagram && (
            <a href={settings.socialInstagram} target="_blank" rel="noopener noreferrer" style={{ color: "rgba(255,255,255,0.7)", transition: "color 0.2s" }}
               onMouseEnter={e => e.currentTarget.style.color = "#f59e0b"}
               onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.7)"}
            >
              <InstagramIcon size={18} />
            </a>
          )}
          {settings?.socialLinkedin && (
            <a href={settings.socialLinkedin} target="_blank" rel="noopener noreferrer" style={{ color: "rgba(255,255,255,0.7)", transition: "color 0.2s" }}
               onMouseEnter={e => e.currentTarget.style.color = "#f59e0b"}
               onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.7)"}
            >
              <LinkedinIcon size={18} />
            </a>
          )}
        </div>
      )}

      {/* Copyright */}
      <p style={{
        margin: 0,
        fontSize: "0.76rem",
        fontWeight: 500,
        color: "rgba(255,255,255,0.55)",
        letterSpacing: "0.04em",
      }}>
        &copy; {new Date().getFullYear()} {settings?.companyName || "Your Company"}. All rights reserved.
      </p>
    </footer>
  );
}
