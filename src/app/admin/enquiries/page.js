"use client";

import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { collection, getDocs, doc, updateDoc, deleteDoc, query, orderBy } from "firebase/firestore/lite";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { blockedInDemo, demoEnquiries } from "@/lib/demoData";
import { Trash2, X } from "lucide-react";

export default function AdminEnquiries() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState(null);

  const fetchEnquiries = async () => {
    if (!isFirebaseConfigured) {
      setEnquiries(demoEnquiries);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const q = query(collection(db, "enquiries"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      const list = snapshot.docs.map(doc => {
        const data = doc.data();
        let dateStr = "N/A";
        if (data.createdAt?.toDate) {
          dateStr = data.createdAt.toDate().toLocaleDateString("en-US", {
            year: "numeric", month: "short", day: "numeric"
          });
        }
        return { id: doc.id, ...data, dateStr };
      });
      setEnquiries(list);
    } catch (err) {
      console.error("Error fetching enquiries", err);
      toast.error("Failed to load enquiries.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnquiries();
  }, []);

  const updateStatus = async (id, newStatus) => {
    if (blockedInDemo()) return;
    try {
      await updateDoc(doc(db, "enquiries", id), { status: newStatus });
      setEnquiries((prev) =>
        prev.map((enq) => (enq.id === id ? { ...enq, status: newStatus } : enq))
      );
      toast.success(`Status updated to ${newStatus}`);
    } catch (err) {
      console.error("Error updating status", err);
      toast.error("Failed to update status.");
    }
  };

  const handleDelete = async (id) => {
    if (blockedInDemo()) return;
    if (!window.confirm("Are you sure you want to delete this enquiry? This action cannot be undone.")) {
      return;
    }
    
    try {
      await deleteDoc(doc(db, "enquiries", id));
      setEnquiries((prev) => prev.filter((enq) => enq.id !== id));
      toast.success("Enquiry deleted successfully.");
    } catch (err) {
      console.error("Error deleting enquiry", err);
      toast.error("Failed to delete enquiry.");
    }
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Enquiries</h1>
          <p>Manage contact submissions and appointment requests.</p>
        </div>
      </div>

      <div className="admin-table-container">
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center' }}>Loading enquiries...</div>
        ) : enquiries.length === 0 ? (
          <div className="admin-empty-state">
            <h3>No enquiries found</h3>
            <p>You don&apos;t have any contact requests yet.</p>
          </div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Name</th>
                <th>Contact</th>
                <th>Status</th>
                <th>Message</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {enquiries.map((enq) => (
                <tr key={enq.id}>
                  <td>{enq.dateStr}</td>
                  <td style={{ fontWeight: 500 }}>{enq.fullName}</td>
                  <td>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
                      <a href={`mailto:${enq.email}`} className="auth-link" style={{ fontSize: "0.85rem" }}>
                        {enq.email}
                      </a>
                      <a href={`tel:${enq.phone}`} style={{ fontSize: "0.85rem", color: "var(--text-secondary)", textDecoration: "none" }}>
                        {enq.phone || "No phone"}
                      </a>
                    </div>
                  </td>
                  <td>
                    <span className={`status-badge ${enq.status === "Responded" ? "completed" : enq.status === "Read" ? "ongoing" : "tie-ups"}`}>
                      {enq.status}
                    </span>
                  </td>
                  <td>
                    {enq.projectDescription ? (
                      <button 
                        onClick={() => setSelectedMessage(enq)}
                        className="btn-secondary" 
                        style={{ padding: "0.3rem 0.6rem", fontSize: "0.75rem", background: "rgba(13, 148, 136, 0.1)", color: "var(--accent-teal)", border: "1px solid var(--accent-teal)", cursor: "pointer" }}
                      >
                        View Details
                      </button>
                    ) : (
                      <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>None</span>
                    )}
                  </td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <select
                        value={enq.status || "New"}
                        onChange={(e) => updateStatus(enq.id, e.target.value)}
                        style={{ padding: "0.3rem 0.5rem", fontSize: "0.8rem", borderRadius: "4px", background: "#1f2937", color: "#ffffff", border: "1px solid #374151", cursor: "pointer" }}
                      >
                        <option value="New" style={{ background: "#1f2937", color: "#ffffff" }}>New</option>
                        <option value="Read" style={{ background: "#1f2937", color: "#ffffff" }}>Read</option>
                        <option value="Responded" style={{ background: "#1f2937", color: "#ffffff" }}>Responded</option>
                      </select>
                      <button
                        onClick={() => handleDelete(enq.id)}
                        className="btn-delete"
                        style={{ 
                          display: "flex", alignItems: "center", justifyContent: "center", 
                          padding: "0.3rem", borderRadius: "4px", 
                          background: "rgba(220, 38, 38, 0.2)", color: "#f87171", border: "1px solid rgba(220, 38, 38, 0.4)", cursor: "pointer" 
                        }}
                        title="Delete Enquiry"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selectedMessage && (
        <div 
          style={{ 
            position: "fixed", 
            inset: 0, 
            background: "rgba(0, 0, 0, 0.75)", 
            backdropFilter: "blur(6px)",
            WebkitBackdropFilter: "blur(6px)",
            display: "flex", 
            alignItems: "center", 
            justifyContent: "center", 
            zIndex: 9999,
            padding: "1rem"
          }} 
          onClick={() => setSelectedMessage(null)}
        >
          <div 
            style={{ 
              background: "#111827", 
              border: "1px solid rgba(255, 255, 255, 0.15)", 
              padding: "2rem", 
              borderRadius: "1.25rem", 
              maxWidth: "600px", 
              width: "100%", 
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.8)",
              color: "#ffffff"
            }} 
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <h3 style={{ margin: 0, fontSize: "1.3rem", fontWeight: 700, fontFamily: "var(--font-heading)", color: "#ffffff" }}>
                Enquiry Details
              </h3>
              <button 
                onClick={() => setSelectedMessage(null)}
                style={{ background: "rgba(255,255,255,0.05)", border: "none", color: "#9ca3af", borderRadius: "50%", width: "32px", height: "32px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
              >
                <X size={18} />
              </button>
            </div>
            
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.2rem", marginBottom: "1.5rem", fontSize: "0.95rem", color: "#f3f4f6" }}>
              <div><strong style={{ color: "#9ca3af" }}>Name:</strong> {selectedMessage.fullName}</div>
              <div><strong style={{ color: "#9ca3af" }}>Phone:</strong> {selectedMessage.phone || 'N/A'}</div>
              <div style={{ gridColumn: "span 2" }}><strong style={{ color: "#9ca3af" }}>Email:</strong> {selectedMessage.email}</div>
              <div><strong style={{ color: "#9ca3af" }}>Location:</strong> {selectedMessage.city || 'N/A'}{selectedMessage.state ? `, ${selectedMessage.state}` : ''}</div>
              <div><strong style={{ color: "#9ca3af" }}>Preferred Contact:</strong> {selectedMessage.contactMethod || 'N/A'}</div>
            </div>

            <h4 style={{ marginBottom: "0.5rem", color: "#9ca3af", fontSize: "0.9rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Project Description</h4>
            <div style={{ background: "rgba(255, 255, 255, 0.03)", border: "1px solid rgba(255, 255, 255, 0.08)", padding: "1.25rem", borderRadius: "0.75rem", fontSize: "0.95rem", lineHeight: 1.6, color: "#e5e7eb", maxHeight: "250px", overflowY: "auto", whiteSpace: "pre-wrap" }}>
              {selectedMessage.projectDescription || "No description provided."}
            </div>
            
            <div style={{ marginTop: "1.8rem", display: "flex", justifyContent: "flex-end" }}>
              <button 
                className="btn-primary" 
                onClick={() => setSelectedMessage(null)}
                style={{ padding: "0.6rem 1.8rem", borderRadius: "0.5rem" }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
