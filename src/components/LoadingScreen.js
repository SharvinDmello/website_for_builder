"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export default function LoadingScreen({ progress, isLoaded, onDismiss }) {
  const containerRef = useRef(null);
  const nameRef = useRef(null);
  const quoteRef = useRef(null);
  const percentRef = useRef(null);
  const barContainerRef = useRef(null);
  const barFillRef = useRef(null);
  const ctaRef = useRef(null);
  const displayedProgress = useRef({ value: 0 });
  const hasDismissed = useRef(false);
  const [fakeLoadComplete, setFakeLoadComplete] = useState(false);

  // Initial entrance animation
  useEffect(() => {
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

    tl.to(nameRef.current, {
      opacity: 1,
      y: 0,
      duration: 1.2,
      delay: 0.3,
    })
      .to(
        quoteRef.current,
        {
          opacity: 1,
          y: 0,
          duration: 1,
        },
        "-=0.5"
      )
      .to(
        [percentRef.current, barContainerRef.current],
        {
          opacity: 1,
          duration: 0.6,
        },
        "-=0.4"
      );
  }, []);

  // Animate progress counter and bar smoothly
  // Even if real progress reaches 100 instantly, we force it to take at least 2.5 seconds
  useEffect(() => {
    gsap.to(displayedProgress.current, {
      value: progress,
      duration: 2.5, // Force a slower animation for visual effect
      ease: "power2.inOut",
      onUpdate: () => {
        const val = Math.round(displayedProgress.current.value);
        if (percentRef.current) {
          percentRef.current.textContent = `${val}%`;
        }
        if (barFillRef.current) {
          barFillRef.current.style.width = `${val}%`;
        }
      },
      onComplete: () => {
        if (progress === 100) {
          setFakeLoadComplete(true);
        }
      }
    });
  }, [progress]);

  // Show scroll CTA when BOTH real load and fake 2.5s animation are done
  useEffect(() => {
    if (isLoaded && fakeLoadComplete && ctaRef.current) {
      gsap.to(ctaRef.current, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        delay: 0.2,
        ease: "power3.out",
      });
    }
  }, [isLoaded, fakeLoadComplete]);

  // Listen for scroll to dismiss
  useEffect(() => {
    if (!isLoaded || !fakeLoadComplete) return;

    const handleScroll = () => {
      if (hasDismissed.current) return;
      hasDismissed.current = true;

      gsap.to(containerRef.current, {
        opacity: 0,
        duration: 0.8,
        ease: "power2.inOut",
        onComplete: () => {
          onDismiss();
        },
      });
    };

    const handleWheel = (e) => {
      if (e.deltaY > 0) handleScroll();
    };

    let touchStartY = 0;
    const handleTouchStart = (e) => {
      touchStartY = e.touches[0].clientY;
    };

    const handleTouchMove = (e) => {
      const diff = touchStartY - e.touches[0].clientY;
      if (diff > 30) handleScroll();
    };

    window.addEventListener("wheel", handleWheel, { passive: true });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
    };
  }, [isLoaded, fakeLoadComplete, onDismiss]);

  return (
    <div ref={containerRef} className="loading-screen">
      <div ref={nameRef} className="loading-logo-container">
        <img src="/images/logo_design.png" alt="Your Company Logo" className="loading-logo" />
      </div>

      <p ref={quoteRef} className="loading-quote">
        Building Today | Creating Tomorrow
        <span className="loading-location">- YOUR CITY -</span>
      </p>

      <div ref={percentRef} className="loading-percent">
        0%
      </div>
      
      <div ref={barContainerRef} className="loading-bar-container">
        <div ref={barFillRef} className="loading-bar-fill" />
      </div>

      <div ref={ctaRef} className="loading-scroll-cta">
        <span className="loading-scroll-text">Scroll to Begin</span>
        <div className="loading-arrow" />
      </div>
    </div>
  );
}
