"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, addDoc, deleteDoc, doc, query, orderBy } from "firebase/firestore/lite";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { blockedInDemo, demoCategories } from "@/lib/demoData";
import toast from "react-hot-toast";
import { Plus, Trash2 } from "lucide-react";

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newCategory, setNewCategory] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    if (!isFirebaseConfigured) {
      setCategories(demoCategories.map(name => ({ id: name, name })));
      setLoading(false);
      return;
    }
    try {
      const q = query(collection(db, "categories"), orderBy("name", "asc"));
      const snapshot = await getDocs(q);
      const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setCategories(fetched);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load categories.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.trim()) return;
    if (blockedInDemo()) return;

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, "categories"), {
        name: newCategory.trim()
      });
      toast.success("Category added!");
      setNewCategory("");
      fetchCategories();
    } catch (err) {
      toast.error("Failed to add category.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (blockedInDemo()) return;
    if (!confirm("Are you sure you want to delete this category?")) return;
    try {
      await deleteDoc(doc(db, "categories", id));
      toast.success("Category deleted.");
      fetchCategories();
    } catch (err) {
      toast.error("Failed to delete category.");
    }
  };

  return (
    <div className="admin-form-container">
      <div className="admin-page-header">
        <div>
          <h1>Categories</h1>
          <p>Manage project categories.</p>
        </div>
      </div>

      <form className="admin-form" onSubmit={handleAddCategory} style={{ marginBottom: '2rem' }}>
        <div className="form-row">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="category-name">New Category Name</label>
            <input
              type="text"
              id="category-name"
              className="form-input"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="e.g. Commercial"
              required
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', paddingTop: '0.5rem' }}>
            <button type="submit" className="btn-submit" disabled={isSubmitting} style={{ width: '100%', padding: '0.85rem' }}>
              <Plus size={18} style={{ display: 'inline', marginRight: '0.5rem', verticalAlign: 'middle' }} />
              Add Category
            </button>
          </div>
        </div>
      </form>

      {loading ? (
        <div className="spinner"></div>
      ) : categories.length === 0 ? (
        <p style={{ color: 'var(--text-secondary)' }}>No categories found. Add one above.</p>
      ) : (
        <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {categories.map((cat) => (
            <li key={cat.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'var(--bg-card)', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
              <span style={{ fontWeight: 500 }}>{cat.name}</span>
              <button 
                onClick={() => handleDelete(cat.id)}
                className="action-btn delete"
              >
                <Trash2 size={18} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
