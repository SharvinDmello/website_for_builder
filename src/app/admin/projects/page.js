"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, doc, deleteDoc, query, orderBy } from "firebase/firestore/lite";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { blockedInDemo, demoProjects } from "@/lib/demoData";
import Link from "next/link";
import { Plus, Edit2, Trash2, FolderKanban } from "lucide-react";

export default function AdminProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProjects = async () => {
    if (!isFirebaseConfigured) {
      setProjects(demoProjects);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const projectsRef = collection(db, "projects");
      const q = query(projectsRef, orderBy("priority", "desc"));
      const snapshot = await getDocs(q);
      const projectsList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setProjects(projectsList);
    } catch (err) {
      console.error("Error fetching projects", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleDelete = async (id) => {
    if (blockedInDemo()) return;
    if (window.confirm("Are you sure you want to delete this project?")) {
      try {
        await deleteDoc(doc(db, "projects", id));
        fetchProjects(); // refresh list
      } catch (err) {
        console.error("Error deleting project", err);
        alert("Failed to delete project");
      }
    }
  };

  return (
    <div className="admin-projects-page">
      <div className="admin-page-header">
        <div>
          <h1>Projects Management</h1>
          <p>Create, edit, and delete portfolio projects</p>
        </div>
        <Link href="/admin/projects/create" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Plus size={18} /> Add Project
        </Link>
      </div>

      <div className="admin-table-container">
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center' }}>Loading projects...</div>
        ) : projects.length > 0 ? (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Project Name</th>
                <th>Category</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {projects.map(project => (
                <tr key={project.id}>
                  <td>
                    <div className="admin-table-img">
                      {project.thumbnail ? (
                        <img src={project.thumbnail} alt={project.projectName} />
                      ) : (
                        <div className="img-placeholder"></div>
                      )}
                    </div>
                  </td>
                  <td style={{ fontWeight: '500' }}>{project.projectName}</td>
                  <td>{project.category}</td>
                  <td>
                    <span className={`status-badge ${project.status?.toLowerCase()}`}>
                      {project.status}
                    </span>
                  </td>
                  <td>{project.priority}</td>
                  <td>
                    <div className="admin-table-actions">
                      <Link href={`/admin/projects/edit/${project.id}`} className="action-btn edit">
                        <Edit2 size={16} />
                      </Link>
                      <button onClick={() => handleDelete(project.id)} className="action-btn delete">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="admin-empty-state">
            <FolderKanban size={48} style={{ color: 'var(--text-light)', marginBottom: '1rem' }} />
            <h3>No Projects Found</h3>
            <p>Get started by adding your first project to the portfolio.</p>
            <Link href="/admin/projects/create" className="btn-primary" style={{ marginTop: '1.5rem', display: 'inline-block' }}>
              Add Project
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
