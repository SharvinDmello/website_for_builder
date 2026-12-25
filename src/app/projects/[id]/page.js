"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ProjectImage from "@/components/ProjectImage";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { doc, getDoc, collection, query, where, limit, getDocs } from "firebase/firestore/lite";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { demoProjects } from "@/lib/demoData";
import { ArrowLeft, MapPin, Calendar, CheckCircle2, Layers, Building } from "lucide-react";

export default function ProjectDetails() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [relatedProjects, setRelatedProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProject = async () => {
      if (!id) return;
      if (!isFirebaseConfigured) {
        const demo = demoProjects.find(p => p.id === id) || null;
        setProject(demo);
        setRelatedProjects(demoProjects.filter(p => p.id !== id && p.category === demo?.category));
        setLoading(false);
        return;
      }
      try {
        const docRef = doc(db, "projects", id);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const projData = { id: docSnap.id, ...docSnap.data() };
          setProject(projData);

          // Fetch related projects
          const relatedQuery = query(
            collection(db, "projects"),
            where("category", "==", projData.category || ""),
            limit(4)
          );
          const relatedSnap = await getDocs(relatedQuery);
          const related = relatedSnap.docs
            .map(d => ({ id: d.id, ...d.data() }))
            .filter(p => p.id !== docSnap.id)
            .slice(0, 3);
            
          setRelatedProjects(related);
        } else {
          setProject(null);
        }
      } catch (err) {
        console.error("Error fetching project:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [id]);

  if (loading) {
    return (
      <main className="project-details-page">
        <Navbar visible={true} />
        <div style={{ display: "flex", height: "80vh", alignItems: "center", justifyContent: "center" }}>
          <div className="spinner"></div>
        </div>
      </main>
    );
  }

  if (!project) {
    return (
      <main className="project-details-page">
        <Navbar visible={true} />
        <div style={{ display: "flex", height: "80vh", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "1rem" }}>
          <h2>Project Not Found</h2>
          <Link href="/projects" className="btn-primary">
            Back to Projects
          </Link>
        </div>
      </main>
    );
  }

  // Related projects already fetched in state

  return (
    <main className="project-details-page" style={{ background: "var(--bg-primary)", minHeight: "100vh" }}>
      <Navbar visible={true} />
      
      {/* Hero Header */}
      <div className="project-details-hero">
        <div className="project-details-hero-bg">
          <ProjectImage src={project.thumbnail} alt={project.projectName} fill priority sizes="100vw" />
          <div className="project-details-overlay"></div>
        </div>
        <div className="project-details-hero-content">
          <div style={{ marginBottom: "1.5rem" }}>
            <Link href="/projects" style={{ color: "var(--gold-light)", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "0.5rem", fontSize: "0.9rem", fontWeight: 500 }}>
              <ArrowLeft size={18} /> Back to Projects
            </Link>
          </div>
          <div className="project-meta-top">
            <span className="project-category">{project.category}</span>
            <span className={`status-badge ${project.status === "Completed" ? "completed" : "ongoing"}`}>
              {project.status}
            </span>
          </div>
          <h1 className="project-title">{project.projectName}</h1>
          <p className="project-location" style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
            <MapPin size={18} /> {project.location}
          </p>
        </div>
      </div>

      <div className="section project-details-body" style={{ maxWidth: "1100px", margin: "0 auto" }}>
        <div className="project-info-grid">
          {/* Description */}
          <div className="project-description-col">
            <h2 style={{ fontFamily: "var(--font-heading)", fontSize: "2rem", marginBottom: "1.2rem" }}>
              Architectural Overview
            </h2>
            <p style={{ lineHeight: 1.8, fontSize: "1.05rem", color: "var(--text-secondary)" }}>
              {project.description}
            </p>
          </div>

          {/* Specifications Card */}
          <div className="project-details-col">
            <div className="details-card">
              <h3>Project Specifications</h3>
              <ul className="details-list">
                {project.client && (
                  <li>
                    <span className="detail-label">Client</span>
                    <span className="detail-value">{project.client}</span>
                  </li>
                )}
                <li>
                  <span className="detail-label">Location</span>
                  <span className="detail-value">{project.location}</span>
                </li>
                <li>
                  <span className="detail-label">Category</span>
                  <span className="detail-value">{project.category}</span>
                </li>
                {project.builtUpArea && (
                  <li>
                    <span className="detail-label">Built-up Area</span>
                    <span className="detail-value">{project.builtUpArea}</span>
                  </li>
                )}
                {project.timeline && (
                  <li>
                    <span className="detail-label">Timeline</span>
                    <span className="detail-value">{project.timeline}</span>
                  </li>
                )}
                <li>
                  <span className="detail-label">Current Status</span>
                  <span className="detail-value" style={{ textTransform: "capitalize" }}>{project.status}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Gallery Section */}
        {project.galleryImages && project.galleryImages.length > 0 && (
          <div className="project-gallery-section" style={{ marginTop: "4rem" }}>
            <h2 style={{ fontFamily: "var(--font-heading)", fontSize: "2.2rem", textAlign: "center", marginBottom: "2rem" }}>
              Visual Showcase
            </h2>
            <div className="project-gallery-grid">
              {project.galleryImages.map((img, i) => (
                <div key={i} className="gallery-image-wrapper">
                  <ProjectImage src={img} alt={`${project.projectName} - Photo ${i + 1}`} width={1024} height={768} sizes="(max-width: 700px) 100vw, 540px" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Related Projects */}
        <div style={{ marginTop: "5rem", paddingTop: "3rem", borderTop: "1px solid var(--card-border)" }}>
          <h2 style={{ fontFamily: "var(--font-heading)", fontSize: "2rem", marginBottom: "2rem" }}>
            Related Projects
          </h2>
          <div className="projects-grid">
            {relatedProjects.map((rel) => (
              <Link href={`/projects/${rel.id}`} key={rel.id} passHref>
                <article className="project-card" style={{ opacity: 1, transform: "none" }}>
                  <div style={{ overflow: "hidden", height: "100%" }}>
                    <ProjectImage src={rel.thumbnail} alt={rel.projectName} className="project-card-image" width={1024} height={640} sizes="(max-width: 900px) 100vw, 360px" style={{ height: "auto" }} />
                  </div>
                  <div className="project-card-overlay" />
                  <div className="project-card-content">
                    <p className="project-card-category">{rel.category}</p>
                    <h3 className="project-card-title">{rel.projectName}</h3>
                    <p className="project-card-location">{rel.location}</p>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}
