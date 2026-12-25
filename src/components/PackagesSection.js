"use client";

import { useEffect, useState, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { collection, getDocs, query, orderBy } from "firebase/firestore/lite";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { demoPackages } from "@/lib/demoData";
import { Plus, Minus } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const PackageCard = ({ pkg }) => {
  const [openSectionIndex, setOpenSectionIndex] = useState(null);

  const toggleSection = (idx) => {
    setOpenSectionIndex(openSectionIndex === idx ? null : idx);
  };

  // Backward compatibility: If the package only has a flat "features" array, convert it to a single section.
  const sections = pkg.sections && pkg.sections.length > 0 ? pkg.sections : 
    (pkg.features && pkg.features.length > 0 ? [{ title: "Features", details: pkg.features }] : []);

  return (
    <div className="package-card-anim package-card-hover" style={{
      background: "rgba(255, 255, 255, 0.02)",
      borderRadius: "1rem",
      overflow: "hidden",
      border: "1px solid rgba(255,255,255,0.05)",
      minWidth: "320px",
      maxWidth: "380px",
      flex: "0 0 auto",
      scrollSnapAlign: "start",
      display: "flex",
      flexDirection: "column"
    }}>
      {/* Header */}
      <div style={{
        background: pkg.color || "#f59e0b",
        color: "#fff",
        padding: "1.5rem",
        textAlign: "center"
      }}>
        <h3 style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: "0.5rem" }}>
          {pkg.name} - {pkg.price}
        </h3>
        <span style={{ fontSize: "0.8rem", opacity: 0.9 }}>(Incl. GST)</span>
      </div>
      
      {/* Sections Accordion */}
      <div style={{ padding: "0 1.5rem 1.5rem 1.5rem", flex: 1, overflowY: "auto", maxHeight: "500px" }}>
        {sections.map((section, idx) => {
          const isOpen = openSectionIndex === idx;
          return (
            <div key={idx} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
              <div 
                onClick={() => toggleSection(idx)}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "1.2rem 0",
                  cursor: "pointer"
                }}
              >
                <span style={{ fontSize: "0.95rem", fontWeight: 500, color: isOpen ? pkg.color || "#f59e0b" : "rgba(255,255,255,0.85)", transition: "color 0.2s" }}>
                  {section.title}
                </span>
                {isOpen ? <Minus size={18} color={pkg.color || "#f59e0b"} /> : <Plus size={18} color="rgba(255,255,255,0.4)" />}
              </div>
              
              {isOpen && (
                <div style={{ paddingBottom: "1.2rem" }}>
                  <ul style={{ margin: 0, paddingLeft: "1.2rem", fontSize: "0.85rem", color: "rgba(255,255,255,0.6)", lineHeight: 1.6 }}>
                    {(section.details || []).map((detail, dIdx) => (
                      <li key={dIdx} style={{ marginBottom: "0.5rem" }}>{detail}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default function PackagesSection({ visible }) {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const sectionRef = useRef(null);
  const scrollContainerRef = useRef(null);
  
  // Drag to scroll state
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  useEffect(() => {
    const fetchPackages = async () => {
      if (!isFirebaseConfigured) {
        setPackages(demoPackages);
        setLoading(false);
        return;
      }
      try {
        const q = query(collection(db, "packages"), orderBy("order", "asc"));
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        
        if (data.length === 0) {
          setPackages([]);
        } else {
          setPackages(data);
        }
      } catch (err) {
        console.error("Error fetching packages:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPackages();
  }, []);

  useEffect(() => {
    if (!visible || loading || !sectionRef.current) return;
    
    const ctx = gsap.context(() => {
      // Header Animation
      gsap.fromTo(
        ".package-header-anim",
        { opacity: 0, y: 30 },
        {
          opacity: 1, y: 0, duration: 0.7, ease: "power2.out",
          scrollTrigger: { trigger: sectionRef.current, start: "top 85%" }
        }
      );
      
      // Ultra-smooth Card Entrance Animation
      gsap.fromTo(
        ".package-card-anim",
        { opacity: 0, y: 45 },
        {
          opacity: 1, y: 0, duration: 0.8, stagger: 0.12, ease: "power3.out", force3D: true,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
          }
        }
      );
    }, sectionRef.current);
    
    return () => ctx.revert();
  }, [visible, loading]);

  if (!visible) return null;

  return (
    <section ref={sectionRef} id="packages" style={{ position: "relative", padding: "2.5rem 5%", background: "transparent", color: "#fff", overflow: "hidden" }}>
      {/* Decorative top line */}
      <div style={{
        position: "absolute",
        top: 0,
        left: "50%",
        transform: "translateX(-50%)",
        width: "100%",
        maxWidth: "1180px",
        height: "1px",
        background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.1) 20%, rgba(255,255,255,0.1) 80%, transparent)"
      }} />
      <style>{`
        .package-card-hover {
          transition: box-shadow 0.3s ease, border-color 0.3s ease;
          will-change: transform, opacity;
        }
        .package-card-hover:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 40px -10px rgba(0, 0, 0, 0.8), 0 0 25px rgba(255, 255, 255, 0.05);
          border-color: rgba(255, 255, 255, 0.18) !important;
          z-index: 10;
        }
        .packages-scroll-container::-webkit-scrollbar {
          height: 8px;
        }
        .packages-scroll-container::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 4px;
        }
        .packages-scroll-container::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.2);
          border-radius: 4px;
        }
        .packages-scroll-container::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.4);
        }
      `}</style>
      <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
        
        <div style={{ textAlign: "center", marginBottom: "3rem" }} className="package-header-anim">
          <h2 style={{ fontFamily: "var(--font-syne)", fontSize: "clamp(2.5rem, 5vw, 4.2rem)", lineHeight: 1.15, fontWeight: 700, letterSpacing: "-1px", marginBottom: "0.75rem" }}>
            Our <span style={{ color: "var(--gold)" }}>Packages</span>
          </h2>
          <p style={{ fontSize: "1.25rem", fontStyle: "italic", color: "rgba(255,255,255,0.9)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "1.25rem", fontWeight: 600 }}>
            FIND THE BEST HOME <span style={{ color: "var(--gold)" }}>CONSTRUCTION PACKAGES</span>
          </p>
        </div>

        <div 
          ref={scrollContainerRef}
          className="packages-scroll-container" 
          style={{ 
            display: "flex", 
            overflowX: "auto", 
            gap: "2rem", 
            paddingBottom: "2rem",
            scrollSnapType: isDragging ? "none" : "x mandatory", // disable snap during drag for smooth feeling
            WebkitOverflowScrolling: "touch",
            cursor: isDragging ? "grabbing" : "grab",
            userSelect: "none",
            WebkitUserSelect: "none"
          }}
          onMouseDown={(e) => {
            setIsDragging(true);
            setStartX(e.pageX - scrollContainerRef.current.offsetLeft);
            setScrollLeft(scrollContainerRef.current.scrollLeft);
          }}
          onMouseLeave={() => setIsDragging(false)}
          onMouseUp={() => setIsDragging(false)}
          onMouseMove={(e) => {
            if (!isDragging) return;
            e.preventDefault();
            const x = e.pageX - scrollContainerRef.current.offsetLeft;
            const walk = (x - startX) * 2; // scroll speed multiplier
            scrollContainerRef.current.scrollLeft = scrollLeft - walk;
          }}
        >
          {packages.map((pkg, i) => (
            <PackageCard key={pkg.id || i} pkg={pkg} />
          ))}
        </div>

      </div>
    </section>
  );
}
