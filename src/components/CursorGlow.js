"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export default function CursorGlow() {
  const glowRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Center initially or just wait for mousemove
    gsap.set(glowRef.current, { x: window.innerWidth / 2, y: window.innerHeight / 2 });

    // Use quickTo for highly optimized, high-frequency updates on mousemove
    const xTo = gsap.quickTo(glowRef.current, "x", { duration: 0.4, ease: "power3" });
    const yTo = gsap.quickTo(glowRef.current, "y", { duration: 0.4, ease: "power3" });

    const handleMouseMove = (e) => {
      xTo(e.clientX);
      yTo(e.clientY);
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div
      ref={glowRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "600px",
        height: "600px",
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(13,148,136,0.12) 0%, rgba(79,70,229,0.05) 40%, transparent 70%)",
        pointerEvents: "none",
        zIndex: 9999,
        transform: "translate(-50%, -50%)",
        willChange: "transform"
      }}
    />
  );
}
