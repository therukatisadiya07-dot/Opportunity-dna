import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import OpportunityDetail from "./pages/OpportunityDetail";
import Profile from "./pages/Profile";
import Analytics from "./pages/Analytics";
import Resume from "./pages/Resume";
import Guidance from "./pages/Guidance";

// Every page except /login and /signup requires a token
const guard = (el) => <ProtectedRoute>{el}</ProtectedRoute>;

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/onboarding" element={guard(<Onboarding />)} />
      <Route path="/dashboard" element={guard(<Dashboard />)} />
      <Route path="/opportunity/:id" element={guard(<OpportunityDetail />)} />
      <Route path="/profile" element={guard(<Profile />)} />
      <Route path="/analytics" element={guard(<Analytics />)} />
      <Route path="/resume" element={guard(<Resume />)} />
      <Route path="/guidance" element={guard(<Guidance />)} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
