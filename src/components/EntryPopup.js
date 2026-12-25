"use client";

import { useState, useEffect } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore/lite";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { X, CheckCircle } from "lucide-react";

export default function EntryPopup() {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", city: "" });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    // Check if the user has already seen the popup in this session
    const hasSeenPopup = sessionStorage.getItem("hasSeenEntryPopup");
    
    if (!hasSeenPopup) {
      // Show popup after 2 minutes (120,000 ms) of opening the website
      const timer = setTimeout(() => {
        setIsOpen(true);
        sessionStorage.setItem("hasSeenEntryPopup", "true");
      }, 120000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isFirebaseConfigured) {
      alert("Demo mode: enquiries are not saved until Firebase is connected.");
      return;
    }
    setLoading(true);
    try {
      const submitData = {
        fullName: formData.name,
        email: formData.email || "not-provided@example.com", 
        phone: formData.phone,
        city: formData.city,
        source: "Entry Popup",
        status: "New",
        createdAt: serverTimestamp() 
      };

      await addDoc(collection(db, "enquiries"), submitData);
      
      // Trigger email API in background
      fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submitData),
      }).catch(err => console.error("Email API Error:", err));

      setSubmitted(true);
      setTimeout(() => {
        setIsOpen(false);
      }, 3000);
    } catch (err) {
      console.error("Error submitting:", err);
      alert("Failed to submit. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: "fixed",
      inset: 0,
      zIndex: 9999,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "rgba(0, 0, 0, 0.7)",
      backdropFilter: "blur(5px)",
      padding: "1rem",
      animation: "fadeIn 0.4s ease-out"
    }}>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(30px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .popup-modal {
          background: rgba(8, 12, 20, 0.95);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          border: 1px solid rgba(245, 158, 11, 0.4);
          border-radius: 1.25rem;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.8), 0 0 35px rgba(245, 158, 11, 0.18);
          overflow: hidden;
          display: flex;
          width: 100%;
          max-width: 800px;
          min-height: 450px;
          position: relative;
          animation: slideUp 0.5s ease-out;
        }
        .popup-left {
          flex: 1;
          display: none;
          background: url('/images/popupimg.jpg') center/cover;
          position: relative;
        }
        .popup-left::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(to right, transparent, rgba(8,12,20,0.85));
        }
        @media (min-width: 768px) {
          .popup-left {
            display: block;
          }
        }
        .popup-right {
          flex: 1;
          padding: 2.5rem;
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }
        .popup-input {
          width: 100%;
          padding: 1rem;
          margin-bottom: 1rem;
          border: 1px solid rgba(255, 255, 255, 0.16);
          border-radius: 0.5rem;
          font-size: 0.95rem;
          font-family: var(--font-body);
          background: rgba(255, 255, 255, 0.05);
          color: #fff;
          transition: border-color 0.3s, background 0.3s;
        }
        .popup-input:focus {
          outline: none;
          border-color: rgba(245, 158, 11, 0.7);
          background: rgba(255, 255, 255, 0.08);
        }
        .popup-submit-btn {
          width: 100%;
          padding: 1rem;
          background: linear-gradient(135deg, #d97706 0%, #f59e0b 60%, #fbbf24 100%);
          color: #1a0f00;
          border: none;
          border-radius: 0.5rem;
          font-weight: 800;
          font-size: 0.95rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          cursor: pointer;
          box-shadow: 0 6px 20px rgba(245, 158, 11, 0.45);
          transition: transform 0.2s, box-shadow 0.2s;
          font-family: var(--font-body);
          margin-top: 0.5rem;
        }
        .popup-submit-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 26px rgba(245, 158, 11, 0.65);
        }
        .popup-close {
          position: absolute;
          top: 1rem;
          right: 1rem;
          background: transparent;
          border: none;
          color: rgba(255, 255, 255, 0.6);
          cursor: pointer;
          transition: color 0.2s;
          padding: 0.5rem;
          z-index: 10;
        }
        .popup-close:hover {
          color: #f59e0b;
        }
      `}</style>
      
      <div className="popup-modal">
        <div className="popup-left"></div>
        
        <div className="popup-right">
          <button className="popup-close" onClick={() => setIsOpen(false)} aria-label="Close popup">
            <X size={24} />
          </button>
          
          {submitted ? (
            <div style={{ textAlign: "center", animation: "fadeIn 0.5s" }}>
              <CheckCircle size={64} color="#f59e0b" style={{ margin: "0 auto 1rem" }} />
              <h3 style={{ fontFamily: "var(--font-syne)", fontSize: "1.5rem", fontWeight: 800, marginBottom: "0.5rem", color: "#ffffff" }}>
                Thank <span style={{ color: "#f59e0b" }}>You!</span>
              </h3>
              <p style={{ color: "rgba(255,255,255,0.85)", fontStyle: "italic" }}>Our construction expert will call you shortly.</p>
            </div>
          ) : (
            <>
              <h2 style={{ fontFamily: "var(--font-syne)", fontSize: "1.85rem", fontWeight: 800, marginBottom: "0.5rem", lineHeight: 1.2, color: "#ffffff" }}>
                Don&apos;t <span style={{ color: "#f59e0b", fontWeight: 800 }}>leave yet!</span>
              </h2>
              <p style={{ fontSize: "0.95rem", fontStyle: "italic", color: "rgba(255,255,255,0.85)", marginBottom: "1.75rem" }}>
                Resolve your queries with our <span style={{ color: "#f59e0b", fontStyle: "italic" }}>construction expert.</span>
              </p>
              
              <form onSubmit={handleSubmit}>
                <input 
                  type="text" 
                  placeholder="Your Name" 
                  required 
                  className="popup-input"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
                
                <input 
                  type="email" 
                  placeholder="Email ID (Optional)" 
                  className="popup-input"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
                
                <div style={{ display: "flex", alignItems: "center", background: "rgba(255, 255, 255, 0.05)", border: "1px solid rgba(255, 255, 255, 0.16)", borderRadius: "0.5rem", marginBottom: "1rem" }}>
                  <span style={{ padding: "0 1rem", color: "#f59e0b", fontWeight: 700, borderRight: "1px solid rgba(255,255,255,0.1)" }}>+91</span>
                  <input 
                    type="tel" 
                    placeholder="Phone Number" 
                    required 
                    className="popup-input"
                    style={{ border: "none", margin: 0, background: "transparent", borderRadius: "0 0.5rem 0.5rem 0" }}
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  />
                </div>
                
                <input 
                  type="text" 
                  placeholder="Location / City" 
                  required 
                  className="popup-input"
                  value={formData.city}
                  onChange={(e) => setFormData({...formData, city: e.target.value})}
                />
                
                <button type="submit" disabled={loading} className="popup-submit-btn" style={{ opacity: loading ? 0.7 : 1 }}>
                  {loading ? "Submitting..." : "Book FREE Consultation"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
