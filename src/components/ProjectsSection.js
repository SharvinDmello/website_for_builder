"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { collection, getDocs, query, orderBy } from "firebase/firestore/lite";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { demoProjects } from "@/lib/demoData";
import ProjectImage from "@/components/ProjectImage";
import Link from "next/link";
import { CheckCircle } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export default function ProjectsSection({ visible }) {
  const sectionRef = useRef(null);
  const hasAnimated = useRef(false);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      if (!isFirebaseConfigured) {
        setProjects(demoProjects);
        setLoading(false);
        return;
      }
      try {
        const q = query(collection(db, "projects"), orderBy("priority", "desc"));
        const snapshot = await getDocs(q);
        const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setProjects(fetched);
      } catch (err) {
        console.error("Failed to fetch projects:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  useEffect(() => {
    if (!visible || hasAnimated.current || !sectionRef.current || loading) return;
    
    const timeout = setTimeout(() => {
      hasAnimated.current = true;
      const ctx = gsap.context(() => {
        gsap.fromTo(
          "[data-projects-text]",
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

        // Remove GSAP on individual marquee cards as it conflicts with the CSS transform animation 
        // and causes severe lag on mobile devices.
      }, sectionRef.current);

      return () => ctx.revert();
    }, 100);

    return () => clearTimeout(timeout);
  }, [visible, loading, projects.length]);

  if (!visible) return null;

  // Two identical halves loop seamlessly; each needs at least 6 cards to fill a wide screen.
  const half = Array(Math.ceil(6 / (projects.length || 1))).fill(projects).flat();

  return (
    <section ref={sectionRef} id="projects" className="projects-section" style={{ position: "relative", overflow: "hidden" }}>
      <style>{`
        @keyframes projectMarquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .project-marquee-container {
          width: 100%;
          overflow: hidden;
          margin-top: 4rem;
          position: relative;
          padding: 1rem 0;
          -webkit-mask-image: linear-gradient(to right, transparent, black 5%, black 95%, transparent);
          mask-image: linear-gradient(to right, transparent, black 5%, black 95%, transparent);
        }
        .project-marquee-track {
          display: flex;
          gap: 2rem;
          width: max-content;
          animation: projectMarquee 25s linear infinite;
        }
        .project-marquee-track:hover {
          animation-play-state: paused;
        }
        .project-marquee-item {
          width: 380px;
          flex-shrink: 0;
        }
        .strength-chip {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.65rem;
          font-size: 0.95rem;
          color: rgba(255, 255, 255, 0.95);
          font-weight: 800;
          padding: 0.75rem 1.5rem;
          border-radius: 2rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.12);
          backdrop-filter: blur(10px);
          cursor: pointer;
          min-width: 250px;
          max-width: 100%;
          box-sizing: border-box;
          transition: transform 0.3s cubic-bezier(0.25, 1, 0.5, 1), background 0.3s, border-color 0.3s, box-shadow 0.3s, color 0.3s;
        }
        .strength-chip:hover {
          transform: translateY(-6px);
          background: rgba(245, 158, 11, 0.15) !important;
          border-color: rgba(245, 158, 11, 0.6) !important;
          color: #ffffff !important;
          box-shadow: 0 10px 25px rgba(245, 158, 11, 0.25);
        }
      `}</style>
      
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

      <div className="section">
        {/* Centered Portfolio Section Header */}
        <div style={{ textAlign: "center", marginBottom: "3rem" }}>
          <h2 className="section-heading" data-projects-text style={{ fontFamily: "var(--font-syne)", fontSize: "clamp(2.5rem, 5vw, 4.2rem)", lineHeight: 1.15, fontWeight: 700, letterSpacing: "-1px", marginBottom: "0.75rem" }}>
            Our <span style={{ color: "var(--gold)" }}>Portfolio</span>
          </h2>
          
          <p data-projects-text style={{ fontSize: "1.25rem", fontStyle: "italic", color: "rgba(255,255,255,0.9)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "1.25rem", fontWeight: 600 }}>
            BUILT ON TRUST, <span style={{ color: "var(--gold)" }}>FOCUSED ON QUALITY</span>
          </p>

          <p className="section-description" data-projects-text style={{ fontSize: "1.15rem", lineHeight: 1.8, maxWidth: "720px", margin: "0 auto", textAlign: "center" }}>
            We combine modern technology, skilled workforce and quality materials to deliver projects that are durable, safe and designed to exceed expectations.
          </p>
        </div>

        <div data-projects-text style={{ marginTop: "2.5rem", marginBottom: "4rem", textAlign: "center" }}>
          <h4 style={{ fontFamily: "var(--font-heading)", fontSize: "1.5rem", fontWeight: 800, marginBottom: "1.25rem", color: "#ffffff" }}>Our <span style={{ color: "var(--gold)", fontWeight: 800 }}>Strengths:</span></h4>
          <ul style={{ listStyle: "none", display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "1.25rem", padding: 0, margin: "0 auto" }}>
            {["Quality Materials", "Advanced Technology", "Expert Engineering", "Timely Completion", "Customer Satisfaction"].map((strength, i) => (
              <li key={i} className="strength-chip" style={{ fontWeight: 800 }}>
                <CheckCircle size={18} color="#f59e0b" />
                <span style={{ color: "#ffffff", fontWeight: 800 }}>{strength}</span>
              </li>
            ))}
          </ul>
        </div>

        {loading ? (
          <div className="project-marquee-container" style={{ opacity: 0.5 }}>
            <div className="project-marquee-track">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="project-marquee-item">
                  <div className="project-card skeleton-card" style={{ height: "400px", width: "100%" }}></div>
                </div>
              ))}
            </div>
          </div>
        ) : projects.length === 0 ? (
          <div className="admin-empty-state" style={{ padding: "4rem 2rem", textAlign: "center" }}>
            <h3>No Featured Projects</h3>
          </div>
        ) : (
          <>
            <div className="project-marquee-container">
              <div className="project-marquee-track" style={{ animationDuration: `${half.length * 2.5}s` }}>
                {[...half, ...half].map((project, i) => (
                  <div key={`${project.id}-${i}`} className="project-marquee-item">
                    <Link href={`/projects/${project.id}`} passHref>
                      <article className="project-card" style={{ transform: 'none' }}>
                        <div style={{ overflow: "hidden" }}>
                          <ProjectImage
                            src={project.thumbnail}
                            alt={project.projectName}
                            className="project-card-image"
                            width={1024}
                            height={640}
                            sizes="380px"
                            style={{ height: "auto" }}
                          />
                        </div>
                        <div className="project-card-content">
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", marginBottom: "0.8rem", width: "100%" }}>
                            <span className="project-card-category">{project.category === "Educational Inst" ? "Educational" : project.category}</span>
                            <span className={`status-badge ${project.status === "Completed" ? "completed" : "ongoing"}`} style={{ fontSize: "0.65rem", padding: "0.2rem 0.6rem", flexShrink: 0 }}>
                              {project.status}
                            </span>
                          </div>
                          <h3 className="project-card-title">{project.projectName}</h3>
                          <p className="project-card-location">{project.location}</p>
                        </div>
                      </article>
                    </Link>
                  </div>
                ))}
              </div>
            </div>

            <div className="projects-cta-container" style={{ marginTop: "5rem", textAlign: "center" }}>
              <Link href="/projects" className="btn-secondary" style={{ padding: "1rem 3rem", border: "1px solid var(--accent-teal)" }}>
                View Full Portfolio
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
