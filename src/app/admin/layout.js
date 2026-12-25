"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import Link from "next/link";
import {
  LayoutDashboard,
  FolderKanban,
  Tags,
  MessageSquare,
  Calendar,
  Mail,
  Settings,
  UserCircle,
  LogOut,
  Menu,
  X,
  Package,
} from "lucide-react";

export default function AdminLayout({ children }) {
  return (
    <AuthProvider>
      <AdminShell>{children}</AdminShell>
    </AuthProvider>
  );
}

function AdminShell({ children }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // If we are on the login page, skip the auth guard entirely
  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (isLoginPage) return;
    if (!loading) {
      if (!user) {
        router.push("/admin/login");
      } else if (user.role !== "admin") {
        router.push("/");
      }
    }
  }, [user, loading, router, isLoginPage]);

  // Close sidebar on route change (mobile)
  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  // Render login page without any admin chrome
  if (isLoginPage) {
    return <>{children}</>;
  }

  if (loading || !user || user.role !== "admin") {
    return (
      <div className="admin-loading">
        <div className="spinner"></div>
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  const navLinks = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
    { href: "/admin/projects", label: "Projects", icon: FolderKanban },
    { href: "/admin/packages", label: "Packages", icon: Package },
    { href: "/admin/categories", label: "Categories", icon: Tags },
    { href: "/admin/enquiries", label: "Enquiries", icon: MessageSquare },
    { href: "/admin/settings", label: "Website Settings", icon: Settings },
    { href: "/admin/account", label: "Manage Account", icon: UserCircle },
  ];

  const isActive = (link) => {
    if (link.exact) return pathname === link.href;
    return pathname.startsWith(link.href);
  };

  return (
    <div className="admin-layout">

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="admin-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`admin-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="admin-brand">
          <Link href="/">YOUR COMPANY</Link>
          <span className="admin-badge">Admin</span>
        </div>

        <nav className="admin-nav">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`admin-nav-link ${isActive(link) ? "active" : ""}`}
              >
                <Icon size={20} />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="admin-sidebar-footer">
          <button onClick={handleLogout} className="admin-logout-btn">
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="admin-content">
        <header className="admin-header">
          <div className="admin-header-left">
            <button
              className="admin-mobile-toggle"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle sidebar"
            >
              {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
            <h2>Welcome, {user.fullName}</h2>
          </div>
          <div className="admin-header-profile">
            {user.profilePicture ? (
              <img src={user.profilePicture} alt="Profile" />
            ) : (
              <div className="admin-avatar-placeholder">
                {user.fullName?.charAt(0) || "A"}
              </div>
            )}
          </div>
        </header>
        <div className="admin-content-inner">
          {children}
        </div>
      </main>
    </div>
  );
}
