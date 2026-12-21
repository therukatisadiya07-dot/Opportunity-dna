import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { Toaster } from "sonner";
import ProtectedRoute from "./components/ProtectedRoute";
import PageTransition from "./components/PageTransition";
import CommandPalette from "./components/CommandPalette";
import CareerAssistant from "./components/CareerAssistant";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import OpportunityDetail from "./pages/OpportunityDetail";
import Profile from "./pages/Profile";
import Analytics from "./pages/Analytics";
import Resume from "./pages/Resume";
import Guidance from "./pages/Guidance";
import { getToken } from "./utils/auth";
import { useTheme } from "./context/ThemeContext";

export default function App() {
  const { isLight } = useTheme();
  const location = useLocation();
  const [cmdOpen, setCmdOpen] = useState(false);

  // Global keyboard shortcuts: Ctrl/Cmd + K or "/" outside form fields
  useEffect(() => {
    const onKey = (e) => {
      const target = e.target;
      const inField =
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((o) => !o);
      } else if (e.key === "/" && !inField && !cmdOpen) {
        e.preventDefault();
        setCmdOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cmdOpen]);

  const openSearch = () => setCmdOpen(true);
  const guard = (el) => (
    <ProtectedRoute>
      <PageTransition>{el}</PageTransition>
    </ProtectedRoute>
  );
  const showWorkspaceWidgets =
    Boolean(getToken()) && !["/", "/login", "/signup"].includes(location.pathname);

  return (
    <MotionConfig reducedMotion="user">
      <Routes location={location}>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<PageTransition><Login /></PageTransition>} />
        <Route path="/signup" element={<PageTransition><Signup /></PageTransition>} />
        <Route path="/onboarding" element={guard(<Onboarding onOpenSearch={openSearch} />)} />
        <Route path="/dashboard" element={guard(<Dashboard onOpenSearch={openSearch} />)} />
        <Route path="/opportunity/:id" element={guard(<OpportunityDetail onOpenSearch={openSearch} />)} />
        <Route path="/profile" element={guard(<Profile onOpenSearch={openSearch} />)} />
        <Route path="/analytics" element={guard(<Analytics onOpenSearch={openSearch} />)} />
        <Route path="/resume" element={guard(<Resume onOpenSearch={openSearch} />)} />
        <Route path="/guidance" element={guard(<Guidance onOpenSearch={openSearch} />)} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
      {showWorkspaceWidgets && <CareerAssistant />}
      <Toaster
        position="bottom-left"
        theme={isLight ? "light" : "dark"}
        toastOptions={{
          style: {
            background: "var(--card-elevated)",
            color: "var(--text)",
            border: "1px solid var(--border-strong)",
            fontFamily: "var(--font)",
          },
        }}
      />
    </MotionConfig>
  );
}
