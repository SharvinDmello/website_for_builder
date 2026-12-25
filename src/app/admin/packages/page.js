"use client";

import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, orderBy } from "firebase/firestore/lite";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { blockedInDemo, demoPackages } from "@/lib/demoData";
import { Plus, Edit2, Trash2, X, PlusCircle, MinusCircle } from "lucide-react";

export default function AdminPackagesPage() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  // Form State
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [color, setColor] = useState("#0d9488");
  const [order, setOrder] = useState(0);
  
  // Sections state: array of { title: string, details: string[] }
  const [sections, setSections] = useState([]);

  const fetchPackages = async () => {
    if (!isFirebaseConfigured) {
      setPackages(demoPackages);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const q = query(collection(db, "packages"), orderBy("order", "asc"));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPackages(data);
    } catch (err) {
      console.error("Error fetching packages:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPackages();
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setName("");
    setPrice("");
    setColor("#0d9488");
    setSections([{ title: "Structure", details: [""] }]);
    setOrder(packages.length);
    setIsModalOpen(true);
  };

  const openEditModal = (pkg) => {
    setEditingId(pkg.id);
    setName(pkg.name);
    // Remove ₹ for editing if it exists to avoid double ₹₹
    setPrice(pkg.price ? pkg.price.replace(/^₹/, "") : "");
    setColor(pkg.color || "#0d9488");
    setOrder(pkg.order || 0);
    
    // Migrate old flat features to sections if necessary
    if (pkg.sections && pkg.sections.length > 0) {
      setSections(structuredClone(pkg.sections)); // the editor mutates sections in place
    } else if (pkg.features && pkg.features.length > 0) {
      setSections([{ title: "Features", details: pkg.features }]);
    } else {
      setSections([]);
    }
    
    setIsModalOpen(true);
  };

  // Section Builders
  const addSection = () => {
    setSections([...sections, { title: "", details: [""] }]);
  };

  const removeSection = (idx) => {
    const newSec = [...sections];
    newSec.splice(idx, 1);
    setSections(newSec);
  };

  const updateSectionTitle = (idx, val) => {
    const newSec = [...sections];
    newSec[idx].title = val;
    setSections(newSec);
  };

  const addDetail = (sIdx) => {
    const newSec = [...sections];
    newSec[sIdx].details.push("");
    setSections(newSec);
  };

  const removeDetail = (sIdx, dIdx) => {
    const newSec = [...sections];
    newSec[sIdx].details.splice(dIdx, 1);
    setSections(newSec);
  };

  const updateDetail = (sIdx, dIdx, val) => {
    const newSec = [...sections];
    newSec[sIdx].details[dIdx] = val;
    setSections(newSec);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (blockedInDemo()) return;
    
    // Clean up empty details and empty sections
    const cleanSections = sections.map(s => ({
      title: s.title.trim(),
      details: s.details.map(d => d.trim()).filter(d => d.length > 0)
    })).filter(s => s.title.length > 0 || s.details.length > 0);
    
    const formattedPrice = price.startsWith("₹") ? price : `₹${price}`;

    const pkgData = {
      name,
      price: formattedPrice,
      color,
      sections: cleanSections,
      order: Number(order)
    };

    try {
      if (editingId) {
        await updateDoc(doc(db, "packages", editingId), pkgData);
      } else {
        await addDoc(collection(db, "packages"), pkgData);
      }
      setIsModalOpen(false);
      fetchPackages();
    } catch (err) {
      console.error("Error saving package:", err);
      alert("Failed to save package");
    }
  };

  const handleDelete = async (id) => {
    if (blockedInDemo()) return;
    if (!window.confirm("Are you sure you want to delete this package?")) return;
    try {
      await deleteDoc(doc(db, "packages", id));
      fetchPackages();
    } catch (err) {
      console.error("Error deleting package:", err);
      alert("Failed to delete package");
    }
  };

  if (loading) return <div>Loading packages...</div>;

  return (
    <div>
      <style>{`
        .admin-modal-scroll::-webkit-scrollbar {
          width: 6px;
        }
        .admin-modal-scroll::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
        }
        .admin-modal-scroll::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.2);
          border-radius: 4px;
        }
      `}</style>
      
      <div className="admin-page-header">
        <div>
          <h1>Manage Packages</h1>
          <p style={{ color: "var(--text-muted)" }}>Add or edit construction packages for the home page</p>
        </div>
        <button className="btn-primary" onClick={openAddModal} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
          <Plus size={18} /> Add Package
        </button>
      </div>

      {packages.length === 0 ? (
        <div className="admin-empty-state">
          <p>No packages found. Add one to display it on the home page.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "1.5rem" }}>
          {packages.map(pkg => {
            const displaySections = pkg.sections && pkg.sections.length > 0 ? pkg.sections : 
              (pkg.features && pkg.features.length > 0 ? [{ title: "Features", details: pkg.features }] : []);
              
            return (
              <div key={pkg.id} style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)", borderRadius: "0.5rem", overflow: "hidden" }}>
                <div style={{ background: pkg.color, color: "#fff", padding: "1rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: "1.1rem" }}>{pkg.name}</h3>
                    <p style={{ margin: 0, fontSize: "0.9rem", opacity: 0.9 }}>{pkg.price}</p>
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <button onClick={() => openEditModal(pkg)} style={{ background: "rgba(0,0,0,0.2)", border: "none", color: "#fff", padding: "0.4rem", borderRadius: "0.3rem", cursor: "pointer" }}>
                      <Edit2 size={16} />
                    </button>
                    <button onClick={() => handleDelete(pkg.id)} style={{ background: "rgba(255,0,0,0.3)", border: "none", color: "#fff", padding: "0.4rem", borderRadius: "0.3rem", cursor: "pointer" }}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                <div style={{ padding: "1rem" }}>
                  <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "0.5rem" }}>Sections ({displaySections.length}):</p>
                  <ul style={{ margin: 0, paddingLeft: "1.2rem", fontSize: "0.9rem" }}>
                    {displaySections.slice(0, 3).map((s, i) => (
                      <li key={i}>{s.title} ({s.details.length} points)</li>
                    ))}
                    {displaySections.length > 3 && <li>...and more</li>}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: "0.75rem" }}>
          <div style={{ background: "var(--bg-primary)", width: "100%", maxWidth: "650px", maxHeight: "90vh", borderRadius: "1rem", overflow: "hidden", border: "1px solid var(--card-border)", display: "flex", flexDirection: "column" }}>
            <div style={{ padding: "1.2rem", borderBottom: "1px solid rgba(255,255,255,0.1)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0 }}>{editingId ? "Edit Package" : "Add Package"}</h3>
              <button onClick={() => setIsModalOpen(false)} style={{ background: "transparent", border: "none", color: "var(--text-muted)", cursor: "pointer" }}>
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="admin-modal-scroll" style={{ padding: "1.2rem", display: "flex", flexDirection: "column", gap: "1.2rem", overflowY: "auto" }}>
              <div>
                <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.9rem", color: "var(--text-secondary)" }}>Package Name</label>
                <input required type="text" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Basic Package" className="admin-input" style={{ width: "100%", padding: "0.75rem", borderRadius: "0.5rem", border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#fff", boxSizing: "border-box" }} />
              </div>
              
              <div className="form-row">
                <div>
                  <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.9rem", color: "var(--text-secondary)" }}>Price (₹ is added automatically)</label>
                  <div style={{ display: "flex", alignItems: "center", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "0.5rem", overflow: "hidden" }}>
                    <span style={{ padding: "0.75rem 1rem", background: "rgba(255,255,255,0.1)", color: "#fff", fontWeight: "bold" }}>₹</span>
                    <input required type="text" value={price} onChange={e => setPrice(e.target.value)} placeholder="1,995/sq.ft" className="admin-input" style={{ width: "100%", minWidth: 0, padding: "0.75rem", border: "none", background: "transparent", color: "#fff", outline: "none", boxSizing: "border-box" }} />
                  </div>
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.9rem", color: "var(--text-secondary)" }}>Header Color</label>
                  <input type="color" value={color} onChange={e => setColor(e.target.value)} style={{ width: "100%", height: "46px", padding: "0", cursor: "pointer", border: "none", borderRadius: "0.5rem", boxSizing: "border-box" }} />
                </div>
              </div>

              <div>
                <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.9rem", color: "var(--text-secondary)" }}>Order</label>
                <input type="number" value={order} onChange={e => setOrder(e.target.value)} className="admin-input" style={{ width: "100%", padding: "0.75rem", borderRadius: "0.5rem", border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#fff", boxSizing: "border-box" }} />
              </div>

              {/* Sections Builder */}
              <div style={{ marginTop: "0.5rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", flexWrap: "wrap", gap: "0.5rem" }}>
                  <label style={{ fontSize: "1.05rem", fontWeight: 600, color: "#fff" }}>Package Sections</label>
                  <button type="button" onClick={addSection} style={{ display: "flex", alignItems: "center", gap: "0.3rem", background: "rgba(255,255,255,0.1)", border: "none", color: "#fff", padding: "0.4rem 0.8rem", borderRadius: "0.3rem", cursor: "pointer", fontSize: "0.85rem" }}>
                    <PlusCircle size={16} /> Add Section
                  </button>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "1.2rem" }}>
                  {sections.map((section, sIdx) => (
                    <div key={sIdx} style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "0.5rem", padding: "0.85rem" }}>
                      
                      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.85rem", alignItems: "center" }}>
                        <input 
                          type="text" 
                          value={section.title} 
                          onChange={(e) => updateSectionTitle(sIdx, e.target.value)} 
                          placeholder="Section Title (e.g. Structure)" 
                          style={{ flex: 1, minWidth: 0, padding: "0.6rem", borderRadius: "0.4rem", border: "1px solid rgba(255,255,255,0.15)", background: "rgba(0,0,0,0.3)", color: "#fff", outline: "none", fontWeight: 600, boxSizing: "border-box" }}
                        />
                        <button type="button" onClick={() => removeSection(sIdx)} style={{ flexShrink: 0, padding: "0.6rem 0.8rem", background: "rgba(220, 38, 38, 0.2)", border: "1px solid rgba(220, 38, 38, 0.3)", color: "#fca5a5", borderRadius: "0.4rem", cursor: "pointer", fontSize: "0.8rem" }}>
                          Remove
                        </button>
                      </div>

                      <div style={{ paddingLeft: "0.5rem", borderLeft: "2px solid rgba(255,255,255,0.1)", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                        {section.details.map((detail, dIdx) => (
                          <div key={dIdx} style={{ display: "flex", gap: "0.4rem", alignItems: "center" }}>
                            <div style={{ width: "5px", height: "5px", borderRadius: "50%", background: "rgba(255,255,255,0.3)", flexShrink: 0 }} />
                            <input 
                              type="text" 
                              value={detail} 
                              onChange={(e) => updateDetail(sIdx, dIdx, e.target.value)} 
                              placeholder="Point detail (e.g. Steel - Kamadhenu)" 
                              style={{ flex: 1, minWidth: 0, padding: "0.5rem", borderRadius: "0.3rem", border: "1px solid rgba(255,255,255,0.05)", background: "transparent", color: "rgba(255,255,255,0.8)", outline: "none", fontSize: "0.85rem", boxSizing: "border-box" }}
                            />
                            <button type="button" onClick={() => removeDetail(sIdx, dIdx)} style={{ flexShrink: 0, background: "transparent", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer", display: "flex", alignItems: "center", padding: "0.3rem" }}>
                              <MinusCircle size={16} />
                            </button>
                          </div>
                        ))}
                        
                        <button type="button" onClick={() => addDetail(sIdx)} style={{ alignSelf: "flex-start", marginTop: "0.5rem", display: "flex", alignItems: "center", gap: "0.3rem", background: "transparent", border: "none", color: "var(--accent-teal)", cursor: "pointer", fontSize: "0.85rem" }}>
                          <Plus size={14} /> Add Point
                        </button>
                      </div>

                    </div>
                  ))}
                  
                  {sections.length === 0 && (
                    <div style={{ padding: "1.5rem", textAlign: "center", border: "1px dashed rgba(255,255,255,0.2)", borderRadius: "0.5rem", color: "rgba(255,255,255,0.5)", fontSize: "0.9rem" }}>
                      No sections added yet. Click "Add Section" to start building this package.
                    </div>
                  )}
                </div>
              </div>
              
              <div className="form-actions" style={{ marginTop: "1rem", paddingTop: "1rem", borderTop: "1px solid rgba(255,255,255,0.1)" }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingId ? "Save Changes" : "Create Package"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
