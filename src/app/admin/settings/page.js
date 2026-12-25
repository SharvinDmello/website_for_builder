"use client";

import { useEffect, useState } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore/lite";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { blockedInDemo, demoSettings } from "@/lib/demoData";
import toast from "react-hot-toast";

export default function AdminSettings() {
  const [settings, setSettings] = useState({
    companyName: "",
    email: "",
    phone: "",
    address: "",
    socialInstagram: "",
    socialLinkedin: "",
    adminEmails: "", // comma separated
  });
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    if (!isFirebaseConfigured) {
      setSettings(demoSettings);
      setLoading(false);
      return;
    }
    try {
      const docRef = doc(db, "settings", "general");
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setSettings(docSnap.data());
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load settings.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setSettings((prev) => ({ ...prev, [e.target.id]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (blockedInDemo()) return;
    setIsSaving(true);
    try {
      await setDoc(doc(db, "settings", "general"), settings, { merge: true });
      toast.success("Settings saved successfully!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to save settings.");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return <div className="spinner"></div>;
  }

  return (
    <div className="admin-form-container">
      <div className="admin-page-header">
        <div>
          <h1>Settings</h1>
          <p>Manage website information and notification emails.</p>
        </div>
      </div>

      <form className="admin-form" onSubmit={handleSubmit}>
        <div className="admin-form-section" style={{ marginTop: 0, paddingTop: 0, borderTop: 'none' }}>
          <h3>Company Information</h3>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="companyName">Company Name</label>
              <input type="text" id="companyName" className="form-input" value={settings.companyName || ""} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="email">Public Email</label>
              <input type="email" id="email" className="form-input" value={settings.email || ""} onChange={handleChange} />
            </div>
          </div>
          <div className="form-row" style={{ marginTop: '1.5rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="phone">Phone Number</label>
              <input type="text" id="phone" className="form-input" value={settings.phone || ""} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="address">Office Address</label>
              <input type="text" id="address" className="form-input" value={settings.address || ""} onChange={handleChange} />
            </div>
          </div>
        </div>

        <div className="admin-form-section">
          <h3>Social Links</h3>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="socialInstagram">Instagram URL</label>
              <input type="url" id="socialInstagram" className="form-input" value={settings.socialInstagram || ""} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="socialLinkedin">LinkedIn URL</label>
              <input type="url" id="socialLinkedin" className="form-input" value={settings.socialLinkedin || ""} onChange={handleChange} />
            </div>
          </div>
        </div>

        <div className="admin-form-section">
          <h3>Email Management (Notifications)</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
            Enter comma-separated email addresses that should receive notifications for new enquiries.
          </p>
          <div className="form-group">
            <label className="form-label" htmlFor="adminEmails">Recipient Emails</label>
            <input type="text" id="adminEmails" className="form-input" value={settings.adminEmails || ""} onChange={handleChange} placeholder="admin@domain.com, support@domain.com" />
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-submit" disabled={isSaving}>
            {isSaving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </form>
    </div>
  );
}
