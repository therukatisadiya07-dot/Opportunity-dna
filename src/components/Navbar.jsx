import { NavLink, useNavigate } from "react-router-dom";
import { logout } from "../utils/auth";

export default function Navbar() {
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate("/login"); };

  return (
    <header className="navbar no-print">
      <div className="navbar-inner">
        <NavLink to="/dashboard" className="brand" aria-label="OpportunityDNA home">
          <span className="logo">OD</span>
          <span><strong>OpportunityDNA</strong><small>Discover Opportunities. Understand Your Potential. Build Your Future.</small></span>
        </NavLink>
        <nav className="nav-links" aria-label="Main">
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/analytics">Analytics</NavLink>
          <NavLink to="/guidance">Guidance</NavLink>
          <NavLink to="/resume">Resume</NavLink>
          <NavLink to="/profile">Profile</NavLink>
          <button onClick={handleLogout}>Logout</button>
        </nav>
      </div>
    </header>
  );
}
