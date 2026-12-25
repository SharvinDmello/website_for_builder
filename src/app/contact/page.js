"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageWrapper from "@/components/PageWrapper";

import toast from "react-hot-toast";

import { collection, addDoc, serverTimestamp } from "firebase/firestore/lite";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { useSettings } from "@/hooks/useSettings";
import { InstagramIcon, LinkedinIcon } from "@/components/Icons";

export default function ContactPage() {
  const settings = useSettings();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    city: "",
    state: "",
    projectDescription: "",
    contactMethod: "Phone",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);



  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.fullName || !formData.phone || !formData.city) {
      toast.error("Please fill in your name, phone number, and city.");
      return;
    }

    if (!isFirebaseConfigured) {
      toast.error("Demo mode: enquiries are not saved until Firebase is connected.");
      return;
    }

    setIsSubmitting(true);
    
    try {
      const submitData = {
        ...formData,
        email: formData.email || "not-provided@example.com",
        status: "New",
        createdAt: serverTimestamp(),
      };
      const newEnquiryRef = await addDoc(collection(db, "enquiries"), submitData);

      // Call the API route to send emails in the background (fire-and-forget)
      fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      }).catch((emailErr) => {
        console.error("Failed to send email notification:", emailErr);
      });
      
      toast.success("Thank you! Your enquiry has been submitted.");
      setFormData({
        fullName: "",
        email: "",
        phone: "",
        city: "",
        state: "",
        projectDescription: "",
        contactMethod: "Phone",
      });
    } catch (err) {
      console.error("Error submitting enquiry:", err);
      toast.error("Failed to submit enquiry. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PageWrapper>
      <main className="projects-page-wrapper" style={{ position: "relative", overflow: "hidden" }}>

      <Navbar visible={true} />
      
      <div className="projects-hero" style={{ height: 'auto', minHeight: '280px', padding: '120px 20px 40px 20px', textAlign: "center" }}>
        <div className="projects-hero-content" style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h1 className="section-heading" style={{ fontFamily: "var(--font-syne)", fontSize: "clamp(2.5rem, 5vw, 4.2rem)", lineHeight: 1.15, fontWeight: 800, letterSpacing: "-1px", marginBottom: "0.75rem", color: "#ffffff" }}>
            Contact <span style={{ color: "var(--gold)", fontWeight: 800 }}>Us</span>
          </h1>

          <p style={{ fontSize: "1.25rem", fontStyle: "italic", color: "rgba(255,255,255,0.9)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "1.25rem", fontWeight: 600 }}>
            READY TO BUILD <span style={{ color: "var(--gold)", fontStyle: "italic" }}>SOMETHING EXTRAORDINARY?</span>
          </p>

          <p className="section-description" style={{ fontSize: "1.15rem", lineHeight: 1.8, maxWidth: "720px", margin: "0 auto", textAlign: "center", color: "rgba(255,255,255,0.85)" }}>
            Fill out the project enquiry form below and our expert team will get in touch with you shortly.
          </p>
        </div>
      </div>

      <section className="section" style={{ paddingTop: '4rem' }}>
        <div className="contact-grid enquiry-grid">
          {/* Left — Contact Info */}
          <div>
            <div className="contact-info-item">
              <h3 className="contact-info-title">Office</h3>
              <p className="contact-info-value">
                {settings?.address}
              </p>
            </div>
            <div className="contact-info-item">
              <h3 className="contact-info-title">Email</h3>
              <p className="contact-info-value">{settings?.email}</p>
            </div>
            <div className="contact-info-item">
              <h3 className="contact-info-title">Phone</h3>
              <p className="contact-info-value">{settings?.phone}</p>
            </div>

            
            {(settings?.socialInstagram || settings?.socialLinkedin) && (
              <div style={{ marginTop: "2rem", paddingTop: "2rem", borderTop: "1px solid rgba(0,0,0,0.1)" }}>
                <p className="contact-info-label">Socials</p>
                <div style={{ display: "flex", gap: "1.5rem", marginTop: "1rem" }}>
                  {settings?.socialInstagram && (
                    <a href={settings.socialInstagram} target="_blank" rel="noopener noreferrer" style={{ color: "var(--gold-dark)", textDecoration: "none" }}>
                      <InstagramIcon size={24} />
                    </a>
                  )}
                  {settings?.socialLinkedin && (
                    <a href={settings.socialLinkedin} target="_blank" rel="noopener noreferrer" style={{ color: "var(--gold-dark)", textDecoration: "none" }}>
                      <LinkedinIcon size={24} />
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right — Enquiry Form */}
          <form
            className="contact-form enquiry-form"
            onSubmit={handleSubmit}
            id="enquiry-form"
            style={{ marginTop: 0 }}
          >
            {/* 1. Personal Details */}
            <h3 className="enquiry-section-title">Personal Details</h3>
            <div className="enquiry-row enquiry-row-3">
              <div className="form-group">
                <label className="form-label" htmlFor="eq-fullName">Full Name *</label>
                <input className="form-input" type="text" id="eq-fullName" name="fullName" value={formData.fullName} onChange={handleChange} placeholder="John Doe" required />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="eq-email">Email (Optional)</label>
                <input className="form-input" type="email" id="eq-email" name="email" value={formData.email} onChange={handleChange} placeholder="john@example.com" />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="eq-phone">Phone *</label>
                <input className="form-input" type="tel" id="eq-phone" name="phone" value={formData.phone} onChange={handleChange} placeholder="+00 00000 00000" required />
              </div>
            </div>

            {/* 2. Location */}
            <h3 className="enquiry-section-title">Location</h3>
            <div className="enquiry-row enquiry-row-2">
              <div className="form-group">
                <label className="form-label" htmlFor="eq-city">City / Location *</label>
                <input className="form-input" type="text" id="eq-city" name="city" value={formData.city} onChange={handleChange} placeholder="Your City" required />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="eq-state">State</label>
                <input className="form-input" type="text" id="eq-state" name="state" value={formData.state} onChange={handleChange} placeholder="Your State" />
              </div>
            </div>

            {/* 3. Additional Details */}
            <h3 className="enquiry-section-title">Additional Details</h3>
            <div className="form-group">
              <label className="form-label" htmlFor="eq-description">Project Description</label>
              <textarea
                className="form-textarea"
                id="eq-description"
                name="projectDescription"
                rows={4}
                value={formData.projectDescription}
                onChange={handleChange}
                placeholder="Describe your project requirements, design preferences, or any special needs..."
              />
            </div>

            <div className="form-group">
              <label className="form-label">Preferred Contact Method</label>
              <div className="enquiry-radio-group">
                {["Phone", "Email"].map((method) => (
                  <label key={method} className="enquiry-radio-label">
                    <input
                      type="radio"
                      name="contactMethod"
                      checked={formData.contactMethod === method}
                      onChange={() => setFormData((prev) => ({ ...prev, contactMethod: method }))}
                    />
                    {method}
                  </label>
                ))}
              </div>
            </div>

            <button type="submit" className="btn-submit enquiry-submit" id="enquiry-submit" disabled={isSubmitting}>
              {isSubmitting ? "Submitting..." : "Submit Enquiry"}
            </button>
          </form>
        </div>
      </section>
      <Footer />
      </main>
    </PageWrapper>
  );
}
