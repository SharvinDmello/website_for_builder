"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ProjectForm from "@/components/admin/ProjectForm";

export default function CreateProject() {
  return (
    <div className="admin-project-form-page">
      <div className="admin-page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Link href="/admin/projects" className="back-btn">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1>Create New Project</h1>
            <p>Add a new project to your portfolio</p>
          </div>
        </div>
      </div>

      <div className="admin-form-container">
        <ProjectForm />
      </div>
    </div>
  );
}
