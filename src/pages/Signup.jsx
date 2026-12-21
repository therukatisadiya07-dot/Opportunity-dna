import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import ODLogo from "../components/ODLogo";
import { AmbientBackdrop, MagneticButton } from "../components/MotionPrimitives";
import api from "../services/api";
import { setToken } from "../utils/auth";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ full_name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (ev) => {
    ev.preventDefault();
    setApiError("");
    const e = {};
    if (!form.full_name.trim()) e.full_name = "Enter your full name.";
    if (!EMAIL_RE.test(form.email)) e.email = "Enter a valid email address.";
    if (form.password.length < 6) e.password = "Password must be at least 6 characters.";
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);
    try {
      const { data } = await api.post("/auth/signup", form);
      setToken(data.access_token || data.token);
    } catch (err) {
      if (err.response) {
        setApiError(err.response.data?.detail || "Could not create the account.");
        setLoading(false);
        return;
      }
      setToken("demo-token");
    }
    localStorage.setItem("user_name", form.full_name);
    navigate("/onboarding");
  };

  return (
    <div className="auth-shell">
      <aside className="auth-side">
        <AmbientBackdrop variant="hero" />
        <Link to="/" className="brand">
          <ODLogo size={24} />
          <span>OpportunityDNA</span>
        </Link>
        <div className="stack-lg">
          <h2>Build a sharper profile from day one.</h2>
          <p className="text-secondary" style={{ maxWidth: "38ch", lineHeight: 1.65 }}>
            Upload an existing resume or enter your details manually to unlock personalized match scoring, skill-gap roadmaps, and A4 resume templates.
          </p>
        </div>
        <div className="meta-line">
          <span>Step 1: Account</span>
          <span className="meta-sep">·</span>
          <span>Step 2: Profile & resume</span>
          <span className="meta-sep">·</span>
          <span>Step 3: Matched feed</span>
        </div>
      </aside>

      <main className="auth-main">
        <div className="auth-top-bar">
          <Link to="/" className="brand hide-desktop" style={{ fontSize: "0.9rem" }}>
            <ODLogo size={22} />
            <span>Home</span>
          </Link>
        </div>

        <div className="auth-card">
          <h1>Create account</h1>
          <p className="tagline">Start matching your skills to verified opportunities.</p>
          {apiError && <div className="alert" role="alert">{apiError}</div>}
          <form onSubmit={onSubmit} noValidate>
            {[
              ["full_name", "Full name", "text", "name"],
              ["email", "Email address", "email", "email"],
              ["password", "Password", "password", "new-password"],
            ].map(([name, label, type, auto]) => (
              <div className="field" key={name}>
                <label htmlFor={name}>{label}</label>
                <input id={name} name={name} type={type} autoComplete={auto} value={form[name]} onChange={onChange} aria-invalid={!!errors[name]} />
                {errors[name] && <span className="field-error">{errors[name]}</span>}
              </div>
            ))}
            <MagneticButton type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Creating account…" : "Create account"}
              {!loading && <ArrowRight size={15} aria-hidden="true" />}
            </MagneticButton>
          </form>
          <p className="muted" style={{ marginTop: 22, textAlign: "center" }}>
            Already have an account? <Link to="/login"><strong>Sign in</strong></Link>
          </p>
        </div>
      </main>
    </div>
  );
}
