"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { collection, addDoc, doc, updateDoc, serverTimestamp, getDocs, query, orderBy } from "firebase/firestore/lite";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { auth } from "@/lib/auth";
import { blockedInDemo, demoCategories } from "@/lib/demoData";
import { Upload, Image as ImageIcon, X, Calendar } from "lucide-react";

export default function ProjectForm({ initialData = null, projectId = null }) {
  const router = useRouter();
  const isEditing = !!projectId;

  const [formData, setFormData] = useState({
    projectName: initialData?.projectName || "",
    description: initialData?.description || "",
    category: initialData?.category || "Residential",
    priority: initialData?.priority || 0,
    status: initialData?.status || "Ongoing",
    location: initialData?.location || "",
    completionDate: initialData?.completionDate || "",
    client: initialData?.client || "",
    builtUpArea: initialData?.builtUpArea || "",
    timeline: initialData?.timeline || "",
    thumbnail: initialData?.thumbnail || "",
    galleryImages: initialData?.galleryImages || [],
  });

  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const fetchCategories = async () => {
      if (!isFirebaseConfigured) {
        setCategories(demoCategories);
        return;
      }
      try {
        const q = query(collection(db, "categories"), orderBy("name", "asc"));
        const snapshot = await getDocs(q);
        const fetched = snapshot.docs.map(doc => doc.data().name);
        
        if (fetched.length > 0) {
          setCategories(fetched);
          if (!initialData?.category) {
            setFormData(prev => ({ ...prev, category: fetched[0] }));
          }
        } else {
          setCategories(["Uncategorized"]);
          if (!initialData?.category) {
            setFormData(prev => ({ ...prev, category: "Uncategorized" }));
          }
        }
      } catch (err) {
        console.error("Failed to fetch categories", err);
        setCategories(["Uncategorized"]);
      }
    };

    fetchCategories();
  }, [initialData]);

  const statuses = ["Ongoing", "Completed", "Tie-ups"];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === "priority" ? Number(value) : value
    }));
  };

  const handleThumbnailChange = (e) => {
    if (e.target.files[0]) {
      setThumbnailFile(e.target.files[0]);
    }
  };

  const handleGalleryChange = (e) => {
    if (e.target.files) {
      setGalleryFiles(Array.from(e.target.files));
    }
  };

  const uploadFile = async (file) => {
    return new Promise((resolve, reject) => {
      setUploadProgress(10); // Start progress

      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        setUploadProgress(50); // Reading complete, sending...
        try {
          const res = await fetch("/api/upload", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${await auth.currentUser?.getIdToken()}`,
            },
            body: JSON.stringify({
              filename: file.name,
              base64: reader.result,
            }),
          });
          
          if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            throw new Error(errData.error || `Upload failed with status ${res.status}`);
          }
          
          const data = await res.json();
          setUploadProgress(100);
          resolve(data.url);
        } catch (error) {
          console.error("Upload error details:", error);
          reject(error);
        }
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (blockedInDemo()) return;
    setLoading(true);
    setError("");

    try {
      let finalThumbnail = formData.thumbnail;
      let finalGallery = [...formData.galleryImages];

      if (thumbnailFile) {
        finalThumbnail = await uploadFile(thumbnailFile);
      }

      // Upload new gallery images if selected
      if (galleryFiles.length > 0) {
        const uploadPromises = galleryFiles.map(file => uploadFile(file));
        const newGalleryUrls = await Promise.all(uploadPromises);
        finalGallery = [...finalGallery, ...newGalleryUrls];
      }

      const projectData = {
        ...formData,
        thumbnail: finalThumbnail,
        galleryImages: finalGallery,
        updatedDate: serverTimestamp(),
      };

      if (isEditing) {
        await updateDoc(doc(db, "projects", projectId), projectData);
      } else {
        projectData.createdDate = serverTimestamp();
        await addDoc(collection(db, "projects"), projectData);
      }

      router.push("/admin/projects");
    } catch (err) {
      console.error("Error saving project:", err);
      setError("Failed to save project. Please try again.");
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  const removeGalleryImage = (indexToRemove) => {
    setFormData(prev => ({
      ...prev,
      galleryImages: prev.galleryImages.filter((_, index) => index !== indexToRemove)
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="admin-form">
      {error && <div className="admin-error">{error}</div>}

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Project Name</label>
          <input
            type="text"
            name="projectName"
            value={formData.projectName}
            onChange={handleInputChange}
            className="form-input"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Category</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleInputChange}
            className="form-input"
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleInputChange}
          className="form-textarea"
          rows="4"
        />
      </div>

      <div className="form-row three-cols">
        <div className="form-group">
          <label className="form-label">Location</label>
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleInputChange}
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Status</label>
          <select
            name="status"
            value={formData.status}
            onChange={handleInputChange}
            className="form-input"
          >
            {statuses.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Calendar size={16} /> Completion Date
          </label>
          <input
            type="date"
            name="completionDate"
            value={formData.completionDate}
            onChange={handleInputChange}
            className="form-input"
          />
        </div>
      </div>

      <div className="form-row three-cols">
        <div className="form-group">
          <label className="form-label">Client</label>
          <input
            type="text"
            name="client"
            value={formData.client}
            onChange={handleInputChange}
            className="form-input"
            placeholder="e.g. Private Client"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Built-up Area</label>
          <input
            type="text"
            name="builtUpArea"
            value={formData.builtUpArea}
            onChange={handleInputChange}
            className="form-input"
            placeholder="e.g. 10,000 Sq. Ft."
          />
        </div>

        <div className="form-group">
          <label className="form-label">Timeline</label>
          <input
            type="text"
            name="timeline"
            value={formData.timeline}
            onChange={handleInputChange}
            className="form-input"
            placeholder="e.g. 18 Months"
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Priority (Higher numbers appear first)</label>
          <input
            type="number"
            name="priority"
            value={formData.priority}
            onChange={handleInputChange}
            className="form-input"
            min="0"
          />
        </div>
      </div>

      <div className="admin-form-section">
        <h3>Media Uploads</h3>
        
        <div className="form-group" style={{ marginBottom: '1.8rem' }}>
          <label className="form-label">Thumbnail Image (Main Cover)</label>
          {formData.thumbnail && !thumbnailFile && (
            <div className="current-thumbnail" style={{ marginBottom: "0.8rem" }}>
              <img src={formData.thumbnail} alt="Current thumbnail" height="100" style={{ borderRadius: "0.5rem", border: "1px solid var(--card-border)" }} />
            </div>
          )}
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label className="custom-file-upload-btn">
              <Upload size={18} />
              <span>Choose Main Image File</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleThumbnailChange}
                style={{ display: "none" }}
                required={!isEditing && !formData.thumbnail}
              />
            </label>
            <div className="file-selected-text">
              {thumbnailFile ? (
                <span>Selected file: <strong>{thumbnailFile.name}</strong></span>
              ) : formData.thumbnail ? (
                <span>Current cover image active</span>
              ) : (
                <span>No image selected yet</span>
              )}
            </div>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Gallery Images (Multiple Photos)</label>
          
          {formData.galleryImages.length > 0 && (
            <div className="current-gallery" style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1rem" }}>
              {formData.galleryImages.map((imgUrl, idx) => (
                <div key={idx} className="gallery-item" style={{ position: "relative", display: "inline-block" }}>
                  <img src={imgUrl} alt={`Gallery ${idx}`} style={{ width: "80px", height: "80px", objectFit: "cover", borderRadius: "0.5rem", border: "1px solid var(--card-border)" }} />
                  <button 
                    type="button" 
                    onClick={() => removeGalleryImage(idx)}
                    style={{
                      position: "absolute",
                      top: "-6px",
                      right: "-6px",
                      background: "#ef4444",
                      color: "#fff",
                      border: "none",
                      borderRadius: "50%",
                      width: "20px",
                      height: "20px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer"
                    }}
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label className="custom-file-upload-btn">
              <ImageIcon size={18} />
              <span>Choose Gallery Image Files</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleGalleryChange}
                style={{ display: "none" }}
              />
            </label>
            <div className="file-selected-text">
              {galleryFiles.length > 0 ? (
                <span>Selected: <strong>{galleryFiles.length} file(s)</strong></span>
              ) : (
                <span>No new gallery files selected</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {uploadProgress > 0 && uploadProgress < 100 && (
        <div className="upload-progress">
          <div className="progress-bar" style={{ width: `${uploadProgress}%` }}></div>
          <span>Uploading... {Math.round(uploadProgress)}%</span>
        </div>
      )}

      <div className="form-actions">
        <button type="button" onClick={() => router.back()} className="btn-secondary">
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? "Saving..." : isEditing ? "Update Project" : "Create Project"}
        </button>
      </div>
    </form>
  );
}
