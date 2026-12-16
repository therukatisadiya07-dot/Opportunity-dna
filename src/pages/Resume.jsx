import { useState } from "react";
import Navbar from "../components/Navbar";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import ResumePreview from "../components/ResumePreview";
import useFetch from "../hooks/useFetch";
import api from "../services/api";
import { student as mockStudent } from "../mockData/student";

export default function Resume() {
  const { data, loading, error } = useFetch(() => api.get("/resume/me").then((r) => r.data), mockStudent);
  const [dismissed, setDismissed] = useState(false);
  if (loading) return <><Navbar /><Loader /></>;
  if (error) return <><Navbar /><main className="container"><ErrorMessage message={error} /></main></>;

  const resume = { skills: [], projects: [], completed: [], certificates: [], ...data };

  return (
    <>
      <Navbar />
      <main className="container" style={{ maxWidth: 820 }}>
        <div className="row-between no-print">
          <div><h1>Resume Rebuilder</h1><p className="muted">Built from your profile, projects, completed opportunities and certificates.</p></div>
          {/* window.print() with print styles = Save as PDF */}
          <button className="btn btn-primary" onClick={() => window.print()}>Download PDF</button>
        </div>
        {resume.completed.length > 0 && !dismissed && (
          <div className="notice no-print" style={{ marginTop: 14 }}>
            You have new achievements, so your resume has been updated. Choose "Save as PDF" in the print window.
            <button className="link-btn" onClick={() => setDismissed(true)}>Dismiss</button>
          </div>
        )}
        <div style={{ marginTop: 16 }}><ResumePreview data={resume} /></div>
      </main>
    </>
  );
}
