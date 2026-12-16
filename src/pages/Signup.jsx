import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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
      if (err.response) { setApiError(err.response.data?.detail || "Could not create the account."); setLoading(false); return; }
      setToken("demo-token"); // backend offline: demo mode
    }
    localStorage.setItem("user_name", form.full_name);
    navigate("/onboarding");
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="logo">OD</div>
        <h1>Create your account</h1>
        <p className="tagline">Discover Opportunities. Understand Your Potential. Build Your Future.</p>
        {apiError && <div className="alert" role="alert">{apiError}</div>}
        <form onSubmit={onSubmit} noValidate>
          {[["full_name", "Full name", "text"], ["email", "Email address", "email"], ["password", "Password", "password"]].map(([name, label, type]) => (
            <div className="field" key={name}>
              <label htmlFor={name}>{label}</label>
              <input id={name} name={name} type={type} value={form[name]} onChange={onChange} aria-invalid={!!errors[name]} />
              {errors[name] && <span className="field-error">{errors[name]}</span>}
            </div>
          ))}
          <button className="btn btn-primary" disabled={loading}>{loading ? "Creating account…" : "Create account"}</button>
        </form>
        <p className="muted" style={{ marginTop: 18 }}>Already have an account? <Link to="/login"><strong>Sign in</strong></Link></p>
      </div>
    </div>
  );
}
