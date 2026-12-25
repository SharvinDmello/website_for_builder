"use client";

/**
 * PageWrapper — shared layout for Buildings, Contact and other public pages.
 * Adds the same fixed construction background image used on the home page,
 * with the same dark tint overlay. Navbar dynamic color switching works
 * automatically because the Navbar reads scroll position from #hero.
 * On these pages there is no hero section, so the navbar stays in "dark mode"
 * (white text) from the start — which is correct against the dark bg.
 */
export default function PageWrapper({ children }) {
  return (
    <div className="page-wrapper-bg">
      <style>{`
        .page-wrapper-bg {
          position: relative;
          min-height: 100vh;
          width: 100%;
          background-color: #060a12;
          background-image: linear-gradient(rgba(5, 8, 14, 0.95), rgba(5, 8, 14, 0.95)), url('/images/page-bg.webp');
          background-size: cover;
          background-position: center top;
          background-repeat: no-repeat;
          background-attachment: fixed;
        }
        @media (max-width: 768px) {
          .page-wrapper-bg {
            background-attachment: scroll !important;
          }
        }
      `}</style>
      <div style={{ position: "relative", zIndex: 1 }}>
        {children}
      </div>
    </div>
  );
}
