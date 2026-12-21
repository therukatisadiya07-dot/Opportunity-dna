import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { LogOut, Menu, Search, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import ODLogo from "./ODLogo";
import { logout } from "../utils/auth";

export default function Navbar({ onOpenSearch }) {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate("/login");
  };

  const links = [
    ["/dashboard", "Dashboard"],
    ["/analytics", "Analytics"],
    ["/guidance", "Guidance"],
    ["/resume", "Resume"],
    ["/profile", "Profile"],
  ];

  return (
    <>
      <header className={`navbar no-print ${scrolled ? "scrolled" : ""}`}>
        <div className="navbar-pill">
          {/* Zone 1: Single-line brand */}
          <NavLink to="/dashboard" className="brand" aria-label="OpportunityDNA dashboard">
            <ODLogo size={24} />
            <span>OpportunityDNA</span>
          </NavLink>

          {/* Zone 2: 5 concise single-line nav links with sliding layoutId pill */}
          <nav className="nav-links" aria-label="Main navigation">
            {links.map(([to, label]) => (
              <NavLink key={to} to={to} className={({ isActive }) => (isActive ? "active" : "")}>
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        className="nav-active-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      />
                    )}
                    {label}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Search & Sign Out */}
          <div className="nav-actions">
            {onOpenSearch && (
              <button
                type="button"
                className="icon-btn"
                onClick={onOpenSearch}
                aria-label="Search (Ctrl+K)"
                title="Search (Ctrl+K)"
              >
                <Search size={14} strokeWidth={1.9} />
                <span className="hide-sm kbd" style={{ border: 0, background: "transparent", padding: 0 }}>⌘K</span>
              </button>
            )}
            <button
              type="button"
              className="icon-btn compact hide-sm"
              onClick={handleLogout}
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut size={14} strokeWidth={1.8} />
            </button>
            <button
              type="button"
              className="icon-btn compact mobile-menu-btn"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            className="mobile-drawer no-print"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {links.map(([to, label]) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) => (isActive ? "active" : "")}
              >
                {label}
              </NavLink>
            ))}
            <hr className="divider" style={{ margin: "10px 0" }} />
            <button type="button" onClick={handleLogout} style={{ color: "var(--bad)" }}>
              <span>Sign out</span>
              <LogOut size={16} />
            </button>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
