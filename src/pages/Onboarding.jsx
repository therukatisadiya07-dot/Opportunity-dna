import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import ProfileForm from "../components/ProfileForm";
import FileUpload from "../components/FileUpload";
import ErrorMessage from "../components/ErrorMessage";
import api from "../services/api";
import { parsedResume } from "../mockData/student";

export default function Onboarding({ onOpenSearch }) {
  const navigate = useNavigate();
  const [initial, setInitial] = useState({ full_name: localStorage.getItem("user_name") || "" });
  const [version, setVersion] = useState(0);
  const [parsing, setParsing] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleResume = async (file) => {
    setParsing(true);
    setError("");
    setNote("");
    try {
      const body = new FormData();
      body.append("file", file);
      const { data } = await api.post("/students/me/resume", body);
      setInitial((p) => ({ ...p, ...data }));
      setNote("Resume parsed. Review the pre-filled details below.");
    } catch (err) {
      if (err.response) setError("Could not read this resume. You can fill the form manually.");
      else {
        setInitial((p) => ({ ...p, ...parsedResume }));
        setNote("Demo mode: sample profile fields populated from your upload.");
      }
    }
    setVersion((v) => v + 1);
    setParsing(false);
  };

  const save = async (data) => {
    setSaving(true);
    setError("");
    try {
      await api.put("/students/me", data);
    } catch (err) {
      if (err.response) {
        setError("Could not save your profile. Please try again.");
        setSaving(false);
        return;
      }
    }
    localStorage.setItem("user_name", data.full_name);
    navigate("/dashboard");
  };

  return (
    <>
      <Navbar onOpenSearch={onOpenSearch} />
      <main className="container container-narrow">
        <div className="page-head">
          <div>
            <h1>Set up your profile</h1>
            <p>Provide your academic background and skills to calibrate opportunity matching.</p>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => navigate("/dashboard")}>
            Skip for now
          </button>
        </div>

        <section className="surface-card stack" style={{ marginBottom: 20 }}>
          <div className="row-between">
            <div>
              <h2>Pre-fill from resume</h2>
              <p className="muted">PDF or DOCX, maximum 5 MB.</p>
            </div>
            <FileUpload label="Upload resume" onFile={handleResume} busy={parsing} />
          </div>
          {note && <div className="success">{note}</div>}
          {error && <ErrorMessage message={error} />}
        </section>

        <section className="surface-card">
          <ProfileForm key={version} initial={initial} onSubmit={save} saving={saving} submitLabel="Save and continue" />
        </section>
      </main>
    </>
  );
}
