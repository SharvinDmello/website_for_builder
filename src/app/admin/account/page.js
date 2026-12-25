"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { doc, updateDoc } from "firebase/firestore/lite";
import { updateEmail, verifyBeforeUpdateEmail, updatePassword, EmailAuthProvider, reauthenticateWithCredential } from "firebase/auth";
import { db } from "@/lib/firebase";
import { auth } from "@/lib/auth";
import { blockedInDemo } from "@/lib/demoData";
import toast from "react-hot-toast";

export default function AdminAccount() {
  const { user } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [isSaving, setIsSaving] = useState(false);

  // Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (blockedInDemo()) return;
    if (!user) return;
    
    setIsSaving(true);
    try {
      // If email has changed, handle Firebase email update flow
      if (email !== user.email && auth.currentUser) {
        try {
          await verifyBeforeUpdateEmail(auth.currentUser, email);
          toast.success("Verification link sent to your new email address! Please click it to confirm.");
        } catch (authErr) {
          console.error("Auth update error:", authErr);
          if (authErr.code === 'auth/requires-recent-login') {
            toast.error("Security requirement: Please log out and log back in to change your email.");
            setIsSaving(false);
            return;
          } else if (authErr.code === 'auth/operation-not-allowed' || authErr.message?.includes('verify')) {
            try {
              await updateEmail(auth.currentUser, email);
            } catch (legacyErr) {
              console.error("Legacy updateEmail error:", legacyErr);
              toast.error("Firebase security requires email verification or updating email via Firebase Console.");
              setIsSaving(false);
              return;
            }
          } else {
            toast.error(authErr.message || "Failed to update login email.");
            setIsSaving(false);
            return;
          }
        }
      }

      await updateDoc(doc(db, "users", user.uid), {
        fullName,
        email,
      });
      toast.success("Account profile updated successfully. Refresh to see changes.");
    } catch (err) {
      console.error(err);
      toast.error("Failed to update account.");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (blockedInDemo()) return;
    if (!auth.currentUser) {
      toast.error("No authenticated user found.");
      return;
    }

    if (!newPassword) {
      toast.error("Please enter a new password.");
      return;
    }

    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }

    setIsChangingPassword(true);
    try {
      // If current password provided, re-authenticate first to ensure smooth transition
      if (currentPassword && auth.currentUser.email) {
        try {
          const credential = EmailAuthProvider.credential(auth.currentUser.email, currentPassword);
          await reauthenticateWithCredential(auth.currentUser, credential);
        } catch (reauthErr) {
          console.error("Re-authentication error:", reauthErr);
          toast.error("Current password is incorrect.");
          setIsChangingPassword(false);
          return;
        }
      }

      await updatePassword(auth.currentUser, newPassword);
      toast.success("Password updated successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      console.error("Error changing password:", err);
      if (err.code === "auth/requires-recent-login") {
        toast.error("Security requirement: Please enter your Current Password or log out and log in again to change your password.");
      } else {
        toast.error(err.message || "Failed to update password.");
      }
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className="admin-form-container">
      <div className="admin-page-header">
        <div>
          <h1>My Account</h1>
          <p>Manage your admin profile details and password.</p>
        </div>
      </div>

      <form className="admin-form" onSubmit={handleSubmit}>
        <div className="admin-form-section" style={{ marginTop: 0, paddingTop: 0, borderTop: 'none' }}>
          <h3>Profile Details</h3>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="fullName">Full Name</label>
              <input 
                type="text" 
                id="fullName" 
                className="form-input" 
                value={fullName} 
                onChange={(e) => setFullName(e.target.value)} 
                required 
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="email">Email</label>
              <input 
                type="email" 
                id="email" 
                className="form-input" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>
        </div>

        <div className="form-actions" style={{ marginBottom: "2.5rem" }}>
          <button type="submit" className="btn-submit" disabled={isSaving}>
            {isSaving ? "Saving..." : "Save Profile Details"}
          </button>
        </div>
      </form>

      <form className="admin-form" onSubmit={handlePasswordSubmit}>
        <div className="admin-form-section">
          <h3>Change Password</h3>
          <p style={{ fontSize: "0.875rem", color: "var(--text-muted)", marginBottom: "1.25rem" }}>
            Update your account password securely.
          </p>
          <div className="form-group" style={{ marginBottom: "1rem" }}>
            <label className="form-label" htmlFor="currentPassword">Current Password (optional if recently logged in)</label>
            <input 
              type="password" 
              id="currentPassword" 
              className="form-input" 
              value={currentPassword} 
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password if required"
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="newPassword">New Password</label>
              <input 
                type="password" 
                id="newPassword" 
                className="form-input" 
                value={newPassword} 
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="confirmPassword">Confirm New Password</label>
              <input 
                type="password" 
                id="confirmPassword" 
                className="form-input" 
                value={confirmPassword} 
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                required
              />
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-submit" disabled={isChangingPassword}>
            {isChangingPassword ? "Updating Password..." : "Update Password"}
          </button>
        </div>
      </form>
    </div>
  );
}
