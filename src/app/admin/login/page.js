"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { isFirebaseConfigured } from "@/lib/firebase";
import { demoAdmin } from "@/lib/demoData";
import { useAuth } from "@/contexts/AuthContext";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { Eye, EyeOff, CheckCircle2, ArrowLeft, Mail } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminLogin() {
  const [email, setEmail] = useState(isFirebaseConfigured ? "" : demoAdmin.email);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Forgot Password State
  const [mode, setMode] = useState("login"); // "login" | "forgot"
  const [resetEmail, setResetEmail] = useState("");
  const [resetSent, setResetSent] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  const { user, login } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && user.role === "admin") {
      router.push("/admin");
    }
  }, [user, router]);

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    try {
      setError("");
      setLoading(true);
      await login(email, password);
      toast.success("Admin access granted. Redirecting...");
      router.push("/admin");
    } catch (err) {
      setError("Failed to login. Please check your credentials.");
      toast.error("Login failed. Check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  // Handle Send Password Reset Link
  const handleSendResetLink = async (e) => {
    e.preventDefault();
    if (!resetEmail) {
      setError("Please enter your registered admin email address.");
      toast.error("Please enter your registered admin email address.");
      return;
    }

    if (!isFirebaseConfigured) {
      setError("Demo mode: password reset needs Firebase.");
      return;
    }

    setResetLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resetEmail }),
      });

      const data = await res.json();

      if (!res.ok) {
        const errMsg = data.error || "This email address is not recognized as an authorized admin account.";
        setError(errMsg);
        toast.error(errMsg);
        return;
      }

      setResetSent(true);
      toast.success(data.message || "Password reset link sent to your email!");
    } catch (err) {
      const fallbackMsg = "Failed to process request. Please try again.";
      setError(fallbackMsg);
      toast.error(fallbackMsg);
    } finally {
      setResetLoading(false);
    }
  };

  const startForgotMode = () => {
    setMode("forgot");
    setResetEmail(email || "");
    setResetSent(false);
    setError("");
  };

  const backToLogin = () => {
    setMode("login");
    setError("");
  };

  return (
    <main className="auth-page admin-auth-page">
      <Navbar />

      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-admin-badge">
            {mode === "login" ? "Portal Login" : "Account Recovery"}
          </div>

          {mode === "login" ? (
            <>
              {error && <div className="auth-error">{error}</div>}

              {!isFirebaseConfigured && process.env.NEXT_PUBLIC_DEMO_ADMIN_PASSWORD && (
                <p className="auth-subtitle">
                  Demo password: <strong>{process.env.NEXT_PUBLIC_DEMO_ADMIN_PASSWORD}</strong>
                </p>
              )}

              <form onSubmit={handleEmailLogin} className="auth-form">
                <div className="form-group">
                  <label className="form-label" htmlFor="admin-email">Email</label>
                  <input
                    id="admin-email"
                    type="email"
                    className="form-input"
                    placeholder="admin@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                  />
                </div>

                <div className="form-group">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
                    <label className="form-label" htmlFor="admin-password" style={{ margin: 0 }}>Password</label>
                    <button
                      type="button"
                      onClick={startForgotMode}
                      style={{
                        background: "none",
                        border: "none",
                        color: "var(--gold, #d1a153)",
                        fontSize: "0.82rem",
                        cursor: "pointer",
                        fontWeight: 600,
                        textDecoration: "underline",
                        padding: 0
                      }}
                    >
                      Forgot Password?
                    </button>
                  </div>

                  <div style={{ position: "relative", width: "100%" }}>
                    <input
                      id="admin-password"
                      type={showPassword ? "text" : "password"}
                      className="form-input"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      autoComplete="current-password"
                      style={{ width: "100%", paddingRight: "2.75rem", boxSizing: "border-box" }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      style={{
                        position: "absolute",
                        right: "0.85rem",
                        top: "50%",
                        transform: "translateY(-50%)",
                        background: "none",
                        border: "none",
                        color: "var(--text-secondary)",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "0.2rem",
                        zIndex: 2,
                      }}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <button type="submit" className="btn-primary auth-submit" disabled={loading}>
                  {loading ? "Logging in..." : "Login"}
                </button>
              </form>
            </>
          ) : (
            /* Forgot Password Email Verification Mode */
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "1rem" }}>
                <button
                  type="button"
                  onClick={backToLogin}
                  style={{
                    background: "none",
                    border: "none",
                    color: "rgba(255,255,255,0.7)",
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                    fontSize: "0.85rem",
                    padding: 0
                  }}
                >
                  <ArrowLeft size={16} /> Back to Login
                </button>
              </div>

              <h1 className="auth-title">Forgot Password</h1>
              <p className="auth-subtitle">
                Enter your registered admin email address to receive a secure password reset link.
              </p>

              {error && <div className="auth-error" style={{ marginBottom: "1rem" }}>{error}</div>}

              {resetSent ? (
                <div style={{
                  background: "rgba(16, 185, 129, 0.12)",
                  border: "1px solid rgba(16, 185, 129, 0.3)",
                  padding: "1.25rem",
                  borderRadius: "0.75rem",
                  color: "#ffffff",
                  marginTop: "1.25rem",
                  marginBottom: "1.5rem"
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "#10b981", fontWeight: 700, fontSize: "1rem", marginBottom: "0.5rem" }}>
                    <CheckCircle2 size={22} />
                    <span>Reset Link Sent!</span>
                  </div>
                  <p style={{ fontSize: "0.875rem", color: "rgba(255,255,255,0.85)", lineHeight: 1.5, margin: 0 }}>
                    A password reset email has been sent to <strong>{resetEmail}</strong>. Please check your inbox and click the link to set your new password.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSendResetLink} className="auth-form">
                  <div className="form-group">
                    <label className="form-label" htmlFor="reset-email">Email Address</label>
                    <div style={{ position: "relative", width: "100%" }}>
                      <input
                        id="reset-email"
                        type="email"
                        className="form-input"
                        placeholder="admin@example.com"
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        required
                        style={{ width: "100%", paddingLeft: "2.5rem", boxSizing: "border-box" }}
                      />
                      <Mail size={18} style={{
                        position: "absolute",
                        left: "0.85rem",
                        top: "50%",
                        transform: "translateY(-50%)",
                        color: "var(--text-secondary)",
                        pointerEvents: "none"
                      }} />
                    </div>
                  </div>

                  <button type="submit" className="btn-primary auth-submit" disabled={resetLoading}>
                    {resetLoading ? "Verifying & Sending Link..." : "Send Password Reset Link"}
                  </button>
                </form>
              )}
            </div>
          )}

          <p className="auth-footer-text" style={{ marginTop: "1.5rem" }}>
            <Link href="/" className="auth-link">Return to public site</Link>
          </p>
        </div>
      </div>
    </main>
  );
}
