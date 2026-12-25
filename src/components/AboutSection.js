"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { GraduationCap, HeartPulse, Home, Building, Paintbrush, Wrench, Award, ShieldCheck, Clock, Coins, Compass, Target, CheckCircle2, MoveHorizontal } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export default function AboutSection({ visible }) {
  const sectionRef = useRef(null);
  const hasAnimated = useRef(false);

  // Card Stack Animation (Hover for Desktop, Swipe for Mobile)
  useEffect(() => {
    if (!visible || !sectionRef.current) return;

    const stackContainer = sectionRef.current.querySelector(".services-stack-container");
    if (!stackContainer) return;

    const cards = Array.from(stackContainer.querySelectorAll(".service-card"));
    if (cards.length === 0) return;

    let cardOrder = cards.map((_, i) => i);
    let isSpread = false;
    let isAnimating = false;

    const updateStack = (animate = true, duration = 0.35) => {
      cardOrder.forEach((originalIndex, currentZIndex) => {
        const card = cards[originalIndex];
        const rot = (currentZIndex - cards.length / 2) * 2.5;
        if (animate) {
          gsap.to(card, {
            position: "absolute",
            top: "50%",
            left: "50%",
            xPercent: -50,
            yPercent: -50,
            x: 0,
            y: 0,
            rotateZ: rot,
            scale: 1,
            opacity: 1,
            zIndex: currentZIndex,
            duration: duration,
            ease: "power2.out",
            overwrite: "auto"
          });
        } else {
          gsap.set(card, {
            position: "absolute",
            top: "50%",
            left: "50%",
            xPercent: -50,
            yPercent: -50,
            x: 0,
            y: 0,
            rotateZ: rot,
            scale: 1,
            opacity: 1,
            zIndex: currentZIndex
          });
        }
      });
    };

    updateStack(false); // Initial positioning

    // ── Cycle top card to bottom ──
    const cycleTopCard = (dir = 1) => {
      if (isAnimating) return;
      isAnimating = true;

      const topCardIndex = cardOrder[cardOrder.length - 1];
      const topCard = cards[topCardIndex];
      const throwX = dir * (window.innerWidth <= 768 ? 280 : 380);

      // Animate top card away cleanly
      gsap.to(topCard, {
        x: throwX,
        rotateZ: dir * 20,
        opacity: 0,
        duration: 0.3,
        ease: "power2.out",
        onComplete: () => {
          // Move top card to bottom of array order
          const moved = cardOrder.pop();
          cardOrder.unshift(moved);

          // Reset opacity/x before repositioning
          gsap.set(topCard, { x: 0, rotateZ: 0, opacity: 1 });
          updateStack(true, 0.35);

          // Always release lock
          isAnimating = false;
        }
      });

      // Animate remaining cards under top card smoothly up 1 zIndex step
      const remaining = cardOrder.slice(0, cardOrder.length - 1);
      remaining.forEach((originalIndex, idx) => {
        const card = cards[originalIndex];
        const newZ = idx + 1;
        const rot = (newZ - cards.length / 2) * 2.5;
        gsap.to(card, {
          rotateZ: rot,
          zIndex: newZ,
          duration: 0.3,
          ease: "power2.out"
        });
      });
    };

    // ── Desktop Hover Spread ──
    const handleMouseEnter = () => {
      if (window.innerWidth <= 900) return;
      isSpread = true;
      const totalWidth = Math.min(960, window.innerWidth * 0.80);
      const step = totalWidth / Math.max(1, cards.length - 1);
      const startX = -totalWidth / 2;

      cardOrder.forEach((originalIndex) => {
        const card = cards[originalIndex];
        const x = startX + (originalIndex * step);
        card.setAttribute("data-spread-x", x.toString());
        gsap.to(card, {
          xPercent: -50,
          yPercent: -50,
          x: x,
          y: 0,
          rotateZ: 0,
          scale: 1.04,
          duration: 0.45,
          ease: "power3.out"
        });
      });
    };

    const handleMouseLeave = () => {
      if (window.innerWidth <= 900) return;
      isSpread = false;
      cards.forEach(c => c.removeAttribute("data-spread-x"));
      updateStack(true, 0.45);
    };

    // ── Touch & Mouse Drag ──
    let startX = 0, currentX = 0, isDragging = false;

    const handleDragStart = (e) => {
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      startX = clientX;
      currentX = clientX;
      isDragging = true;
    };

    const handleDragMove = (e) => {
      if (!isDragging) return;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      currentX = clientX;
      const diffX = currentX - startX;
      if (Math.abs(diffX) > 4) {
        const topCardIndex = cardOrder[cardOrder.length - 1];
        const topCard = cards[topCardIndex];
        const baseRot = (cardOrder.length - 1 - cards.length / 2) * 2;
        gsap.to(topCard, {
          x: diffX,
          rotateZ: baseRot + (diffX * 0.04),
          duration: 0.05,
          ease: "none"
        });
      }
    };

    const handleDragEnd = () => {
      if (!isDragging) return;
      isDragging = false;
      const diffX = currentX - startX;

      if (Math.abs(diffX) > 40) {
        cycleTopCard(diffX > 0 ? 1 : -1);
      } else {
        updateStack(true, 0.35);
      }
    };

    // Card Individual Listeners (Instant Hover Pop on PC)
    const cardClickHandlers = [];
    const cardHoverEnterHandlers = [];
    const cardHoverLeaveHandlers = [];

    cards.forEach((card, idx) => {
      const handleClick = (e) => {
        e.stopPropagation();
        if (isSpread) {
          const orderPos = cardOrder.indexOf(idx);
          if (orderPos !== -1 && orderPos !== cardOrder.length - 1) {
            cardOrder.splice(orderPos, 1);
            cardOrder.push(idx);
            updateStack(true, 0.4);
          }
        } else {
          cycleTopCard(1);
        }
      };

      const handleHoverEnter = () => {
        if (window.innerWidth <= 900) return;
        if (!isSpread) {
          handleMouseEnter();
        } else {
          const posX = parseFloat(card.getAttribute("data-spread-x") || "0");
          gsap.to(card, {
            x: posX,
            y: -24,
            scale: 1.16,
            zIndex: 100,
            duration: 0.25,
            ease: "power2.out",
            overwrite: "auto"
          });
        }
      };

      const handleHoverLeave = () => {
        if (window.innerWidth > 900 && isSpread) {
          const posX = parseFloat(card.getAttribute("data-spread-x") || "0");
          const currentZ = cardOrder.indexOf(idx);
          gsap.to(card, {
            x: posX,
            y: 0,
            scale: 1.04,
            zIndex: currentZ,
            duration: 0.25,
            ease: "power2.out",
            overwrite: "auto"
          });
        }
      };

      cardClickHandlers.push(handleClick);
      cardHoverEnterHandlers.push(handleHoverEnter);
      cardHoverLeaveHandlers.push(handleHoverLeave);

      card.addEventListener("click", handleClick);
      card.addEventListener("mouseenter", handleHoverEnter);
      card.addEventListener("mouseleave", handleHoverLeave);
      card.addEventListener("touchstart", handleDragStart, { passive: true });
      card.addEventListener("touchmove", handleDragMove, { passive: true });
      card.addEventListener("touchend", handleDragEnd);
      card.addEventListener("mousedown", handleDragStart);
    });

    const handleWindowMouseMove = (e) => handleDragMove(e);
    const handleWindowMouseUp = () => handleDragEnd();

    window.addEventListener("mousemove", handleWindowMouseMove);
    window.addEventListener("mouseup", handleWindowMouseUp);

    stackContainer.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      stackContainer.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("mousemove", handleWindowMouseMove);
      window.removeEventListener("mouseup", handleWindowMouseUp);
      cards.forEach((card, idx) => {
        card.removeEventListener("click", cardClickHandlers[idx]);
        card.removeEventListener("mouseenter", cardHoverEnterHandlers[idx]);
        card.removeEventListener("mouseleave", cardHoverLeaveHandlers[idx]);
        card.removeEventListener("touchstart", handleDragStart);
        card.removeEventListener("touchmove", handleDragMove);
        card.removeEventListener("touchend", handleDragEnd);
        card.removeEventListener("mousedown", handleDragStart);
      });
    };
  }, [visible]);

  useEffect(() => {
    if (!visible || hasAnimated.current || !sectionRef.current) return;
    hasAnimated.current = true;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-about-text]",
        { opacity: 0, y: 80, rotateX: 15, filter: "blur(10px)" },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          filter: "blur(0px)",
          duration: 0.6,
          stagger: 0.08,
          ease: "power4.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 90%",
          },
        }
      );

      gsap.fromTo(
        ".img-primary",
        { opacity: 0, x: -100, scale: 0.8 },
        {
          opacity: 1, x: 0, scale: 1, duration: 0.7, ease: "power3.out",
          scrollTrigger: { trigger: ".about-images-wrapper", start: "top 90%" },
        }
      );

      gsap.to(".img-primary", {
        yPercent: -15, ease: "none",
        scrollTrigger: { trigger: ".about-images-wrapper", start: "top bottom", end: "bottom top", scrub: true },
      });

      gsap.fromTo(
        "[data-vm-anim]",
        { opacity: 0, x: 80, rotateY: 8, filter: "blur(8px)" },
        {
          opacity: 1, x: 0, rotateY: 0, filter: "blur(0px)", duration: 0.6, stagger: 0.1, ease: "power4.out",
          scrollTrigger: { trigger: ".vision-mission-container", start: "top 95%" },
        }
      );

      gsap.fromTo(
        ".services-stack-container",
        { opacity: 0, scale: 0.8, y: 100 },
        {
          opacity: 1, scale: 1, y: 0, duration: 0.6, ease: "back.out(1.2)",
          scrollTrigger: { trigger: ".services-container", start: "top 90%" },
        }
      );

      gsap.fromTo(
        ".highlight-card",
        { opacity: 0, x: -60, filter: "blur(6px)" },
        {
          opacity: 1, x: 0, filter: "blur(0px)", duration: 0.5, stagger: 0.1, ease: "power4.out",
          scrollTrigger: { trigger: ".highlights-container", start: "top 90%" },
        }
      );


    }, sectionRef.current);

    return () => ctx.revert();
  }, [visible]);

  if (!visible) return null;

  return (
    <section ref={sectionRef} id="about" className="about-section" style={{ position: "relative" }}>
      <div className="section">
        
        {/* Title centered in 2 lines above image & text */}
        <div style={{ textAlign: "center", marginBottom: "3.5rem" }}>
          <h2 className="section-heading" data-about-text style={{ fontFamily: "var(--font-syne)", fontSize: "clamp(2.5rem, 5vw, 4.2rem)", lineHeight: 1.15, fontWeight: 700, letterSpacing: "-1px" }}>
            About<br />
            <span style={{ color: "var(--gold)", textTransform: "uppercase" }}>YOUR COMPANY</span>
          </h2>
        </div>

        {/* Image and Text Row — Top Aligned */}
        <div className="about-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", alignItems: "start", gap: "4rem", marginBottom: "4rem" }}>
          
          {/* Left — Single Image */}
          <div className="about-images-wrapper" style={{ position: "relative", width: "100%", display: "flex", alignItems: "flex-start" }}>
            <div className="img-primary" style={{ position: "relative", width: "100%", borderRadius: "1rem", overflow: "hidden", border: "1px solid rgba(255,255,255,0.1)", zIndex: 1, boxShadow: "0 20px 40px rgba(0,0,0,0.5)" }}>
              <Image
                src="/images/about_image.jpg"
                width={1600}
                height={1067}
                sizes="(max-width: 900px) 100vw, 540px"
                alt="Your Company Construction"
                style={{ width: "100%", height: "100%", objectFit: "cover", aspectRatio: "16/10", display: "block" }}
              />
            </div>
          </div>

          {/* Right — Text Content (Flush to top) */}
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-start", gap: "1.25rem", paddingTop: 0, marginTop: 0 }}>
            <p className="section-description" data-about-text style={{ fontSize: "1.15rem", lineHeight: 1.85, margin: 0, padding: 0, color: "rgba(255,255,255,0.92)", fontStyle: "italic" }}>
              With years of experience, Your Company has built a strong reputation in Your City for delivering quality construction with integrity, innovation and dedication. We take pride in creating structures that stand the test of time and add value to communities.
            </p>
            <p
              className="section-description"
              style={{ fontSize: "1.15rem", lineHeight: 1.85, margin: 0, padding: 0, color: "rgba(255,255,255,0.85)", fontStyle: "italic" }}
              data-about-text
            >
              From educational institutions to healthcare facilities, residential homes to commercial spaces—we build more than just buildings, we build trust.
            </p>
          </div>
        </div>

        {/* Combined Vision and Mission (Single Box, Vertical Layout) */}
        <div className="vision-mission-container" style={{ maxWidth: "900px", margin: "0 auto" }}>
          <div data-vm-anim style={{
            background: "rgba(12, 12, 20, 0.65)",
            backdropFilter: "blur(16px)",
            padding: "3rem 2.5rem",
            borderRadius: "1.25rem",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            display: "flex",
            flexDirection: "column",
            gap: "2.5rem",
            position: "relative",
            overflow: "hidden",
            boxShadow: "0 15px 40px rgba(0,0,0,0.6)",
            transition: "all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "translateY(-10px) scale(1.01)";
            e.currentTarget.style.borderColor = "rgba(245, 158, 11, 0.5)";
            e.currentTarget.style.boxShadow = "0 25px 50px rgba(245, 158, 11, 0.25), 0 0 30px rgba(245, 158, 11, 0.15)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "none";
            e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
            e.currentTarget.style.boxShadow = "0 15px 40px rgba(0,0,0,0.6)";
          }}
          >
            {/* Top Section: OUR VISION */}
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.25rem" }}>
                <div style={{ background: "linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(217, 119, 6, 0.1))", padding: "0.85rem", borderRadius: "0.75rem", border: "1px solid rgba(245, 158, 11, 0.3)" }}>
                  <Compass size={28} color="#f59e0b" />
                </div>
                <h3 style={{ fontSize: "1.8rem", fontFamily: "var(--font-syne)", fontWeight: 800, color: "#ffffff", letterSpacing: "0.5px", margin: 0 }}>
                  OUR <span style={{ color: "var(--gold)", fontWeight: 800 }}>VISION</span>
                </h3>
              </div>
              <p style={{ color: "rgba(255,255,255,0.88)", fontStyle: "italic", lineHeight: 1.8, fontSize: "1.05rem", margin: 0 }}>
                To be the most trusted and preferred construction company in Your City, recognized for quality, innovation and customer satisfaction.
              </p>
            </div>

            {/* Divider Line inside the box */}
            <div style={{ width: "100%", height: "1px", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.12) 20%, rgba(255,255,255,0.12) 80%, transparent)" }} />

            {/* Bottom Section: OUR MISSION */}
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.25rem" }}>
                <div style={{ background: "linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(217, 119, 6, 0.1))", padding: "0.85rem", borderRadius: "0.75rem", border: "1px solid rgba(245, 158, 11, 0.3)" }}>
                  <Target size={28} color="#f59e0b" />
                </div>
                <h3 style={{ fontSize: "1.8rem", fontFamily: "var(--font-syne)", fontWeight: 800, color: "#ffffff", letterSpacing: "0.5px", margin: 0 }}>
                  OUR <span style={{ color: "var(--gold)", fontWeight: 800 }}>MISSION</span>
                </h3>
              </div>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "1rem" }}>
                {[
                  "Deliver superior quality construction with timely completion.",
                  "Ensure affordability without compromising on standards.",
                  "Create safe, sustainable and innovative structures.",
                  "Build long-term relationships based on trust and transparency.",
                  "Empower our team with skills, technology and values."
                ].map((item, idx) => (
                  <li key={idx} style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem", color: "rgba(255,255,255,0.88)", fontStyle: "italic", fontSize: "1rem", lineHeight: 1.6 }}>
                    <span style={{ color: "#f59e0b", fontWeight: "bold", fontSize: "1.1rem" }}>✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Middle: Interactive Services Stack */}
        <div className="services-container" style={{ marginTop: "2.5rem", textAlign: "center" }}>
          <h3 style={{
            fontFamily: "var(--font-syne)",
            fontSize: "clamp(2rem, 4vw, 3.2rem)",
            fontWeight: 800,
            marginBottom: "1rem",
            color: "#ffffff"
          }} data-about-text>
            Our <span style={{ color: "var(--gold)", fontWeight: 800 }}>Expertise</span>
          </h3>
          <style>{`
            .desktop-hint { display: inline; }
            .mobile-hint { display: none; }
            @media (max-width: 900px) {
              .desktop-hint { display: none; }
              .mobile-hint { display: flex; align-items: center; justify-content: center; gap: 0.5rem; }
            }
          `}</style>
          <p data-about-text style={{ color: "var(--text-secondary)", marginBottom: "3rem" }}>
            <span className="desktop-hint">Hover or tap cards to explore our services</span>
            <span className="mobile-hint">
              <MoveHorizontal size={18} color="var(--accent-teal)" /> Swipe or tap cards to explore
            </span>
          </p>
          
          <div className="services-stack-container" style={{ position: "relative", minHeight: "310px", height: "310px", width: "100%", margin: "1rem auto 0 auto", maxWidth: "800px", perspective: "1000px", display: "flex", flexDirection: "column", gap: "1.5rem", alignItems: "center" }}>
            {[
              { icon: GraduationCap, text: "Educational Institutions", color: "#f59e0b" },
              { icon: HeartPulse, text: "Hospitals & Healthcare", color: "#8b5cf6" },
              { icon: Home, text: "Residential Buildings", color: "#4f46e5" },
              { icon: Building, text: "Commercial Complexes", color: "#10b981" },
              { icon: Paintbrush, text: "Interior & Turnkey Projects", color: "#ec4899" },
              { icon: Wrench, text: "Renovation & Restoration", color: "#3b82f6" },
            ].map((svc, i) => (
              <div key={i} className="service-card" style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                padding: "2rem",
                width: "220px",
                height: "280px",
                background: "rgba(12, 12, 20, 0.9)",
                backdropFilter: "blur(20px)",
                borderRadius: "1rem",
                border: `2px solid ${svc.color}60`,
                boxShadow: `0 20px 40px rgba(0,0,0,0.8), 0 0 30px ${svc.color}20`,
                cursor: "pointer",
                userSelect: "none",
                WebkitUserSelect: "none",
                touchAction: "pan-y"
              }}>
                <div style={{
                  background: `linear-gradient(135deg, ${svc.color}30, ${svc.color}10)`,
                  padding: "1.5rem",
                  borderRadius: "50%",
                  color: svc.color,
                  marginBottom: "1.5rem",
                }}>
                  <svc.icon size={36} />
                </div>
                <span style={{ fontWeight: 700, fontSize: "1.1rem", color: "#fff", fontFamily: "var(--font-syne)" }}>{svc.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Middle: Highlights (Horizontal Layout) */}
        <div className="highlights-container" style={{ marginTop: "3.5rem" }}>
          <h3 style={{
            fontFamily: "var(--font-syne)",
            fontSize: "clamp(2rem, 4vw, 3.2rem)",
            fontWeight: 800,
            marginBottom: "2.5rem",
            textAlign: "center",
            color: "#ffffff"
          }} data-about-text>
            <span style={{ color: "#ffffff", fontWeight: 800 }}>High</span><span style={{ color: "var(--gold)", fontWeight: 800 }}>lights</span>
          </h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "2rem" }}>
            {[
              { icon: Award, title: "Quality Construction", desc: "Uncompromising standards.", color: "#f59e0b" },
              { icon: ShieldCheck, title: "Trust & Reliability", desc: "A proven track record.", color: "#4f46e5" },
              { icon: Clock, title: "On-Time Delivery", desc: "Rigorous timelines.", color: "#8b5cf6" },
              { icon: Coins, title: "Affordable Prices", desc: "Cost-effective solutions.", color: "#10b981" },
            ].map((hl, i) => (
              <div key={i} className="highlight-card" style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                padding: "2.5rem 1.5rem",
                background: "rgba(12, 12, 20, 0.6)",
                border: "1px solid rgba(255, 255, 255, 0.06)",
                borderRadius: "1rem",
                position: "relative",
                overflow: "hidden",
                transition: "all 0.3s ease",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-10px)"; e.currentTarget.style.borderColor = hl.color; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)"; }}
              >
                <hl.icon size={36} color={hl.color} style={{ marginBottom: "1.2rem", position: "relative" }} />
                <h4 style={{ fontSize: "1.2rem", fontWeight: 600, color: "#fff", marginBottom: "0.5rem", position: "relative", fontFamily: "var(--font-syne)" }}>{hl.title}</h4>
                <p style={{ fontSize: "0.95rem", color: "var(--text-secondary)", lineHeight: 1.5, position: "relative" }}>{hl.desc}</p>
              </div>
            ))}
          </div>
        </div>



      </div>
    </section>
  );
}
