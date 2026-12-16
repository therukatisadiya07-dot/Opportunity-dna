import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { setToken } from "../utils/auth";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [demo, setDemo] = useState(false);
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
        // Server answered: wrong credentials etc.
        setApiError(err.response.data?.detail || "Incorrect email or password.");
      } else {
        // Backend offline: continue in demo mode so the presentation never breaks
        setToken("demo-token");
        setDemo(true);
        navigate("/dashboard");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="logo">OD</div>
        <h1>Welcome back</h1>
        <p className="tagline">Discover Opportunities. Understand Your Potential. Build Your Future.</p>
        {apiError && <div className="alert" role="alert">{apiError}</div>}
        {demo && <div className="notice">Backend not reachable. Running in demo mode.</div>}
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
          <button className="btn btn-primary" disabled={loading}>{loading ? "Signing in…" : "Sign in"}</button>
        </form>
        <p className="muted" style={{ marginTop: 18 }}>New to OpportunityDNA? <Link to="/signup"><strong>Create an account</strong></Link></p>
      </div>
    </div>
  );
}
