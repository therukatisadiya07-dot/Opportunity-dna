import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import ProfileForm from "../components/ProfileForm";
import FileUpload from "../components/FileUpload";
import ErrorMessage from "../components/ErrorMessage";
import api from "../services/api";
import { parsedResume } from "../mockData/student";

// Step after signup: fill details manually or pre-fill from a resume
export default function Onboarding() {
  const navigate = useNavigate();
  const [initial, setInitial] = useState({ full_name: localStorage.getItem("user_name") || "" });
  const [version, setVersion] = useState(0);
  const [parsing, setParsing] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleResume = async (file) => {
    setParsing(true); setError(""); setNote("");
    try {
      const body = new FormData(); body.append("file", file);
      const { data } = await api.post("/students/me/resume", body);
      setInitial((p) => ({ ...p, ...data })); setNote("Resume read. Please check the details below.");
    } catch (err) {
      if (err.response) setError("Could not read this resume. You can fill the form manually.");
      else { setInitial((p) => ({ ...p, ...parsedResume })); setNote("Demo mode: sample details filled in."); }
    }
    setVersion((v) => v + 1); setParsing(false);
  };

  const save = async (data) => {
    setSaving(true); setError("");
    try { await api.put("/students/me", data); }
    catch (err) { if (err.response) { setError("Could not save your profile. Please try again."); setSaving(false); return; } }
    localStorage.setItem("user_name", data.full_name);
    navigate("/dashboard");
  };

  return (
    <>
      <Navbar />
      <main className="container" style={{ maxWidth: 800 }}>
        <h1>Tell us about yourself</h1>
        <p className="muted">We use this to match you with the right opportunities.</p>
        <section className="card stack" style={{ marginTop: 16 }}>
          <div className="row-between">
            <div><h2>Upload your resume</h2><p className="muted">PDF or DOCX, max 5 MB. We will pre-fill the form for you.</p></div>
            <FileUpload label="Upload resume" onFile={handleResume} busy={parsing} />
          </div>
          {note && <div className="success">{note}</div>}
          {error && <ErrorMessage message={error} />}
        </section>
        <section className="card" style={{ marginTop: 16 }}>
          <ProfileForm key={version} initial={initial} onSubmit={save} saving={saving} submitLabel="Save and continue" />
          <button className="btn btn-outline" style={{ marginTop: 10 }} onClick={() => navigate("/dashboard")}>Skip for now</button>
        </section>
      </main>
    </>
  );
}
