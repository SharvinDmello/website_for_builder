"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { ArrowRight, Phone, Mail, MapPin } from "lucide-react";
import { useSettings } from "@/hooks/useSettings";
import { InstagramIcon, LinkedinIcon } from "@/components/Icons";

gsap.registerPlugin(ScrollTrigger);

export default function ContactSection({ visible }) {
  const sectionRef = useRef(null);
  const hasAnimated = useRef(false);
  const settings = useSettings();

  // Mouse-tracking glow & 3D Tilt on the contact card
  useEffect(() => {
    if (!visible || !sectionRef.current) return;

    const card = sectionRef.current.querySelector("[data-contact-card]");
    if (!card) return;

    const handleMouseMove = (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty("--mouse-x", `${x}px`);
      card.style.setProperty("--mouse-y", `${y}px`);
      
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -4;
      const rotateY = ((x - centerX) / centerX) * 4;
      
      gsap.to(card, {
        rotateX: rotateX,
        rotateY: rotateY,
        duration: 0.5,
        ease: "power2.out",
        transformPerspective: 1000
      });
    };

    const handleMouseLeave = () => {
      gsap.to(card, {
        rotateX: 0,
        rotateY: 0,
        duration: 1,
        ease: "elastic.out(1, 0.5)",
      });
    };

    card.addEventListener("mousemove", handleMouseMove);
    card.addEventListener("mouseleave", handleMouseLeave);
    return () => {
      card.removeEventListener("mousemove", handleMouseMove);
      card.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [visible]);

  useEffect(() => {
    if (!visible || hasAnimated.current || !sectionRef.current) return;
    hasAnimated.current = true;

    const ctx = gsap.context(() => {
      // Staggered text reveal with heavy blur and rotation
      gsap.fromTo(
        "[data-contact-anim]",
        { opacity: 0, y: 80, rotateX: 12, filter: "blur(10px)" },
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

      // Contact card slide-in with glow
      gsap.fromTo(
        "[data-contact-card]",
        { opacity: 0, x: 80, rotateY: 8, filter: "blur(8px)" },
        {
          opacity: 1,
          x: 0,
          rotateY: 0,
          filter: "blur(0px)",
          duration: 0.7,
          ease: "power4.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 85%",
          },
        }
      );
    }, sectionRef.current);

    return () => ctx.revert();
  }, [visible]);

  if (!visible) return null;

  return (
    <section ref={sectionRef} className="contact-section" id="contact">

      <div className="section" style={{ paddingBottom: "3rem" }}>
        <div className="about-grid" style={{ alignItems: "center" }}>
          <div>
            <h2 className="section-heading" data-contact-anim style={{ fontFamily: "var(--font-syne)", fontSize: "clamp(2.5rem, 5vw, 4.2rem)", lineHeight: 1.15, fontWeight: 700, letterSpacing: "-1px", marginBottom: "0.75rem" }}>
              Project <span style={{ color: "var(--gold)" }}>Enquiry</span>
            </h2>
            <p data-contact-anim style={{ fontSize: "1.25rem", fontStyle: "italic", color: "rgba(255,255,255,0.9)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "1.5rem", fontWeight: 600 }}>
              LET&apos;S BUILD SOMETHING <span style={{ color: "var(--gold)" }}>EXTRAORDINARY</span>
            </p>
            
            <p className="section-description" data-contact-anim style={{ marginBottom: "2.5rem" }}>
              Ready to bring your vision to life? Whether you're looking for architectural design, 
              interior styling, or full turnkey construction, our team of experts is here to help 
              you craft a masterpiece.
            </p>

            <div data-contact-anim>
              <Link href="/contact" className="btn-primary" style={{ display: "inline-flex", alignItems: "center", gap: "0.75rem", position: "relative", zIndex: 1 }}>
                Start Your Project <ArrowRight size={18} />
              </Link>
            </div>
          </div>
          
          <div data-contact-card style={{
            background: "rgba(12, 12, 20, 0.6)",
            backdropFilter: "blur(12px)",
            padding: "3rem 2rem",
            borderRadius: "1rem",
            border: "1px solid rgba(255, 255, 255, 0.06)",
            position: "relative",
            overflow: "hidden",
          }}>
            {/* Mouse glow */}
            <div style={{
              position: "absolute",
              inset: 0,
              background: "radial-gradient(300px circle at var(--mouse-x) var(--mouse-y), rgba(0, 240, 255, 0.06), transparent 60%)",
              pointerEvents: "none",
            }} />
            
            <h3 style={{ fontFamily: "var(--font-heading)", fontSize: "1.5rem", marginBottom: "2rem", color: "#fff", position: "relative" }}>Contact Details</h3>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", position: "relative" }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: "1rem" }}>
                <div style={{ background: "linear-gradient(135deg, rgba(0, 240, 255, 0.15), rgba(139, 92, 246, 0.15))", padding: "0.6rem", borderRadius: "0.5rem" }}>
                  <Phone size={20} color="#f59e0b" />
                </div>
                <div>
                  <h4 style={{ margin: 0, marginBottom: "0.2rem", fontSize: "1.1rem", color: "#fff" }}>Call Us</h4>
                  <p style={{ color: "var(--text-secondary)" }}>{settings?.phone}</p>
                </div>
              </div>
              
              <div style={{ display: "flex", alignItems: "flex-start", gap: "1rem" }}>
                <div style={{ background: "linear-gradient(135deg, rgba(139, 92, 246, 0.15), rgba(255, 0, 229, 0.15))", padding: "0.6rem", borderRadius: "0.5rem" }}>
                  <Mail size={20} color="#4f46e5" />
                </div>
                <div>
                  <h4 style={{ margin: 0, marginBottom: "0.2rem", fontSize: "1.1rem", color: "#fff" }}>Email Us</h4>
                  <p style={{ color: "var(--text-secondary)" }}>{settings?.email}</p>
                </div>
              </div>
              
              <div style={{ display: "flex", alignItems: "flex-start", gap: "1rem" }}>
                <div style={{ background: "linear-gradient(135deg, rgba(255, 0, 229, 0.15), rgba(255, 107, 43, 0.15))", padding: "0.6rem", borderRadius: "0.5rem" }}>
                  <MapPin size={20} color="#8b5cf6" />
                </div>
                <div>
                  <h4 style={{ margin: 0, marginBottom: "0.2rem", fontSize: "1.1rem", color: "#fff" }}>Visit Us</h4>
                  <p style={{ color: "var(--text-secondary)", lineHeight: 1.5 }}>
                    {settings?.address}
                  </p>
                </div>
              </div>
            </div>
            
            <div style={{ display: "flex", gap: "1.5rem", marginTop: "2rem", paddingTop: "2rem", borderTop: "1px solid rgba(255, 255, 255, 0.06)", position: "relative" }}>
              {settings?.socialInstagram && (
                <a href={settings.socialInstagram} target="_blank" rel="noopener noreferrer" style={{ color: "#f59e0b", textDecoration: "none", display: "flex", alignItems: "center", gap: "0.5rem", transition: "all 0.3s ease" }}>
                  <InstagramIcon size={24} />
                </a>
              )}
              {settings?.socialLinkedin && (
                <a href={settings.socialLinkedin} target="_blank" rel="noopener noreferrer" style={{ color: "#4f46e5", textDecoration: "none", display: "flex", alignItems: "center", gap: "0.5rem", transition: "all 0.3s ease" }}>
                  <LinkedinIcon size={24} />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
