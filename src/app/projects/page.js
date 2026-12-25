"use client";

import { useEffect, useState } from "react";
import ProjectImage from "@/components/ProjectImage";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageWrapper from "@/components/PageWrapper";
import { collection, getDocs, query, orderBy } from "firebase/firestore/lite";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { demoCategories, demoProjects } from "@/lib/demoData";


export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [categories, setCategories] = useState(["All"]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    const fetchData = async () => {
      if (!isFirebaseConfigured) {
        setCategories(["All", "Completed", "Ongoing", ...demoCategories]);
        setProjects(demoProjects);
        setLoading(false);
        return;
      }
      try {
        const [catSnapshot, projSnapshot] = await Promise.all([
          getDocs(query(collection(db, "categories"), orderBy("name", "asc"))),
          getDocs(query(collection(db, "projects"), orderBy("priority", "desc"))),
        ]);
        const fetchedCats = catSnapshot.docs.map(doc => doc.data().name);
        // Ensure "All", "Completed", "Ongoing" are available as filters
        setCategories(["All", "Completed", "Ongoing", ...fetchedCats]);

        const fetchedProjs = projSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setProjects(fetchedProjs);
      } catch (err) {
        console.error("Error fetching data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredProjects = projects.filter((project) => {
    if (activeCategory === "All") return true;
    if (activeCategory === "Completed" || activeCategory === "Ongoing") {
      return project.status === activeCategory;
    }
    return project.category?.toLowerCase() === activeCategory.toLowerCase();
  });

  return (
    <PageWrapper>
      <main className="projects-page-wrapper" style={{ position: "relative", overflow: "hidden" }}>

      <Navbar visible={true} />

      <div className="projects-hero">
        <div className="projects-hero-content" style={{ textAlign: "center" }}>
          <h1 className="hero-heading" style={{ opacity: 1, transform: 'none', fontFamily: "var(--font-syne)", fontSize: "clamp(2.5rem, 5vw, 4.2rem)", lineHeight: 1.15, fontWeight: 700, letterSpacing: "-1px", marginBottom: "0.75rem" }}>
            Our <span style={{ color: "var(--gold)" }}>Portfolio</span>
          </h1>
          <p style={{ fontSize: "1.25rem", fontStyle: "italic", color: "rgba(255,255,255,0.9)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "1.25rem", fontWeight: 600 }}>
            BUILT ON TRUST, <span style={{ color: "var(--gold)" }}>FOCUSED ON QUALITY</span>
          </p>
          <p className="hero-description" style={{ margin: "0 auto", opacity: 1, maxWidth: "720px", fontSize: "1.15rem", lineHeight: 1.8 }}>
            We combine modern technology, skilled workforce and quality materials to deliver projects that are durable, safe and designed to exceed expectations.
          </p>
        </div>
      </div>

      <section className="projects-container" style={{ paddingTop: '2rem', paddingBottom: '6rem', marginBottom: '2rem' }}>
        <div className="projects-filter">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`filter-chip ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="projects-grid" style={{ opacity: 1, transform: 'none' }}>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="project-card skeleton-card">
                <div className="skeleton skeleton-image"></div>
              </div>
            ))}
          </div>
        ) : filteredProjects.length > 0 ? (
          <div className="projects-grid">
            {filteredProjects.map((project, i) => (
              <Link href={`/projects/${project.id}`} key={project.id} passHref style={{ display: 'block', textDecoration: 'none' }}>
                <article className="project-card" style={{ opacity: 1, transform: 'none', height: '100%' }}>
                  <div style={{ overflow: "hidden", height: "100%" }}>
                    <ProjectImage
                      src={project.thumbnail}
                      alt={project.projectName}
                      className="project-card-image"
                      width={1024}
                      height={640}
                      sizes="(max-width: 900px) 100vw, 360px"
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
            ))}
          </div>
        ) : (
          <div className="admin-empty-state" style={{ padding: "4rem 2rem" }}>
            <h3>No projects found in this category</h3>
            <p>Select another category or view all projects above.</p>
          </div>
        )}
      </section>
      <Footer />
      </main>
    </PageWrapper>
  );
}
