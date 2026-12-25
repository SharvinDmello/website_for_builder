"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { doc, getDoc } from "firebase/firestore/lite";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { demoProjects } from "@/lib/demoData";
import { ArrowLeft } from "lucide-react";
import ProjectForm from "@/components/admin/ProjectForm";

export default function EditProject() {
  const { id } = useParams();
  const [projectData, setProjectData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProject = async () => {
      if (!isFirebaseConfigured) {
        setProjectData(demoProjects.find(p => p.id === id) || null);
        setLoading(false);
        return;
      }
      try {
        const docRef = doc(db, "projects", id);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          setProjectData(docSnap.data());
        } else {
          console.error("No such document!");
        }
      } catch (err) {
        console.error("Error fetching project", err);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProject();
    }
  }, [id]);

  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading project data...</div>;
  }

  if (!projectData) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Project not found.</div>;
  }

  return (
    <div className="admin-project-form-page">
      <div className="admin-page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Link href="/admin/projects" className="back-btn">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1>Edit Project</h1>
            <p>Update details for {projectData.projectName}</p>
          </div>
        </div>
      </div>

      <div className="admin-form-container">
        <ProjectForm initialData={projectData} projectId={id} />
      </div>
    </div>
  );
}
