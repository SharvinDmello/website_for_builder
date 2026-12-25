"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { collection, getCount, getDocs, query, orderBy, limit } from "firebase/firestore/lite";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { demoCategories, demoEnquiries, demoProjects } from "@/lib/demoData";
import {
  FolderKanban,
  Tags,
  MessageSquare,
  TrendingUp,
  ArrowUpRight,
} from "lucide-react";

export default function AdminDashboard() {
  const [stats, setStats] = useState({ projects: 0, enquiries: 0, categories: 6 });
  const [recentProjects, setRecentProjects] = useState([]);
  const [recentEnquiries, setRecentEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!isFirebaseConfigured) {
        setStats({ projects: demoProjects.length, enquiries: demoEnquiries.length, categories: demoCategories.length });
        setRecentProjects(demoProjects);
        setRecentEnquiries(demoEnquiries);
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const [projSnapshot, enqSnapshot, projCount, enqCount, catCount] = await Promise.all([
          getDocs(query(collection(db, "projects"), orderBy("createdDate", "desc"), limit(5))),
          getDocs(query(collection(db, "enquiries"), orderBy("createdAt", "desc"), limit(5))),
          getCount(collection(db, "projects")),
          getCount(collection(db, "enquiries")),
          getCount(collection(db, "categories")),
        ]);
        const projs = projSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        
        const enqs = enqSnapshot.docs.map(doc => {
          const data = doc.data();
          let dateStr = "N/A";
          if (data.createdAt?.toDate) {
            dateStr = data.createdAt.toDate().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
          }
          return { id: doc.id, ...data, dateStr };
        });


        setStats({
          projects: projCount.data().count,
          enquiries: enqCount.data().count,
          categories: catCount.data().count
        });
        setRecentProjects(projs);
        setRecentEnquiries(enqs);
      } catch (err) {
        console.error("Failed to load dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const statCards = [
    { label: "Total Projects", value: stats.projects, icon: FolderKanban, color: "var(--accent-teal)", href: "/admin/projects" },
    { label: "Categories", value: stats.categories, icon: Tags, color: "var(--accent-indigo)", href: "/admin/categories" },
    { label: "Enquiries", value: stats.enquiries, icon: MessageSquare, color: "var(--accent-violet)", href: "/admin/enquiries" },
  ];

  if (loading) {
    return <div style={{ padding: "2rem" }}>Loading dashboard...</div>;
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-header-section">
        <h1>Dashboard Overview</h1>
        <p>Monitor your website performance and content</p>
      </div>

      <div className="admin-stats-grid">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link href={stat.href} key={stat.label} style={{ textDecoration: "none" }}>
              <div className="admin-stat-card" style={{ cursor: "pointer", transition: "transform 0.2s, box-shadow 0.2s" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <h3>{stat.label}</h3>
                  <div style={{
                    width: "40px", height: "40px", borderRadius: "0.6rem",
                    background: `${stat.color}12`, display: "flex",
                    alignItems: "center", justifyContent: "center"
                  }}>
                    <Icon size={20} color={stat.color} />
                  </div>
                </div>
                <div className="stat-value">{stat.value}</div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.3rem", marginTop: "0.5rem", fontSize: "0.8rem", color: "var(--accent-teal)" }}>
                  <TrendingUp size={14} />
                  <span>View details</span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Recent Projects */}
      <div className="admin-recent-section">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
          <h2>Recently Added Projects</h2>
          <Link href="/admin/projects" className="auth-link" style={{ fontSize: "0.85rem", display: "flex", alignItems: "center", gap: "0.3rem" }}>
            View All <ArrowUpRight size={14} />
          </Link>
        </div>
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Project Name</th>
                <th>Category</th>
                <th>Status</th>
                <th>Priority</th>
              </tr>
            </thead>
            <tbody>
              {recentProjects.length > 0 ? recentProjects.map((project) => (
                <tr key={project.id}>
                  <td style={{ fontWeight: 500 }}>{project.projectName}</td>
                  <td>{project.category}</td>
                  <td>
                    <span className={`status-badge ${project.status?.toLowerCase()}`}>
                      {project.status}
                    </span>
                  </td>
                  <td>{project.priority}</td>
                </tr>
              )) : (
                <tr><td colSpan="4" style={{ textAlign: "center", padding: "2rem" }}>No projects added yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Enquiries */}
      <div className="admin-recent-section" style={{ marginTop: "2.5rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
          <h2>Recent Enquiries</h2>
          <Link href="/admin/enquiries" className="auth-link" style={{ fontSize: "0.85rem", display: "flex", alignItems: "center", gap: "0.3rem" }}>
            View All <ArrowUpRight size={14} />
          </Link>
        </div>
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Client</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentEnquiries.length > 0 ? recentEnquiries.map((enq) => (
                <tr key={enq.id}>
                  <td style={{ fontWeight: 500 }}>{enq.fullName}</td>
                  <td>{enq.dateStr}</td>
                  <td>
                    <span className={`status-badge ${enq.status === "Responded" ? "completed" : enq.status === "Read" ? "ongoing" : "tie-ups"}`}>
                      {enq.status}
                    </span>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan="4" style={{ textAlign: "center", padding: "2rem" }}>No enquiries received yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
