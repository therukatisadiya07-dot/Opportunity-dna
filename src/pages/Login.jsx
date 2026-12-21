import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import ODLogo from "../components/ODLogo";
import { AmbientBackdrop, MagneticButton } from "../components/MotionPrimitives";
import api from "../services/api";
import { setToken } from "../utils/auth";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    const e = {};
    if (!EMAIL_RE.test(form.email)) e.email = "Enter a valid email address.";
    if (form.password.length < 6) e.password = "Password must be at least 6 characters.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (ev) => {
    ev.preventDefault();
    setApiError("");
    if (!validate()) return;
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", form);
      setToken(data.access_token || data.token);
      navigate("/dashboard");
    } catch (err) {
      if (err.response) {
        setApiError(err.response.data?.detail || "Incorrect email or password.");
      } else {
        // Backend offline: continue in demo mode seamlessly
        setToken("demo-token");
        navigate("/dashboard");
      }
    } finally {
      setLoading(false);
    }
  };

  const enterDemo = () => {
    setToken("demo-token");
    navigate("/dashboard");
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
          <h2>Discover Opportunities. Understand Your Potential.</h2>
          <p className="text-secondary" style={{ maxWidth: "38ch", lineHeight: 1.65 }}>
            Verify listings before applying, map missing skills to deadline windows, and keep your A4 resume synced with every achievement.
          </p>
        </div>
        <div className="meta-line">
          <span>Verified sources</span>
          <span className="meta-sep">·</span>
          <span>Readiness planning</span>
          <span className="meta-sep">·</span>
          <span>Built-in demo mode</span>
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
          <h1>Sign in</h1>
          <p className="tagline">Continue to your OpportunityDNA workspace.</p>
          {apiError && <div className="alert" role="alert">{apiError}</div>}
          <form onSubmit={onSubmit} noValidate>
            <div className="field">
              <label htmlFor="email">Email address</label>
              <input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={onChange} aria-invalid={!!errors.email} />
              {errors.email && <span className="field-error">{errors.email}</span>}
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" name="password" type="password" autoComplete="current-password" value={form.password} onChange={onChange} aria-invalid={!!errors.password} />
              {errors.password && <span className="field-error">{errors.password}</span>}
            </div>
            <MagneticButton type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Signing in…" : "Sign in"}
              {!loading && <ArrowRight size={15} aria-hidden="true" />}
            </MagneticButton>
          </form>

          <button type="button" className="btn btn-outline" style={{ width: "100%", marginTop: 10 }} onClick={enterDemo}>
            Explore in demo mode
          </button>

          <p className="muted" style={{ marginTop: 22, textAlign: "center" }}>
            New to OpportunityDNA? <Link to="/signup"><strong>Create an account</strong></Link>
          </p>
        </div>
      </main>
    </div>
  );
}
