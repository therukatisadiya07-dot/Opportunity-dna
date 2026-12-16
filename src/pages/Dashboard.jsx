import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import CategoryChips from "../components/CategoryChips";
import OpportunityCard from "../components/OpportunityCard";
import DeadlineItem from "../components/DeadlineItem";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import useFetch from "../hooks/useFetch";
import api from "../services/api";
import { opportunities as mockOpps } from "../mockData/opportunities";
import { student as mockStudent } from "../mockData/student";
import { daysLeft } from "../utils/date";

export default function Dashboard() {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("match");

  const opps = useFetch(() => api.get("/match/me").then((r) => r.data), mockOpps);
  const me = useFetch(() => api.get("/students/me").then((r) => r.data), mockStudent);

  // Only active, trusted listings that have not expired
  const active = useMemo(
    () => (opps.data || []).filter((o) => daysLeft(o.deadline) >= 0 && (o.trust_score ?? 100) >= 40),
    [opps.data]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return active
      .filter((o) => category === "All" || o.type === category)
      .filter((o) => !q || `${o.title} ${o.organization}`.toLowerCase().includes(q))
      .sort((a, b) =>
        sort === "match" ? b.match_score - a.match_score
        : sort === "trust" ? (b.trust_score ?? 0) - (a.trust_score ?? 0)
        : new Date(a.deadline) - new Date(b.deadline));
  }, [active, category, query, sort]);

  const upcoming = useMemo(
    () => [...active].sort((a, b) => new Date(a.deadline) - new Date(b.deadline)).slice(0, 5),
    [active]
  );

  const name = me.data?.full_name || localStorage.getItem("user_name") || "Student";

  return (
    <>
      <Navbar />
      <main className="container">
        <h1>Welcome back, {name}</h1>
        <p className="muted">{me.data?.goal_profession ? `Goal: ${me.data.goal_profession}. ` : ""}Discover Opportunities. Understand Your Potential. Build Your Future.</p>
        <div className="row-inline" style={{ marginTop: 10 }}>
          <Link className="btn btn-outline" to="/resume">Resume Rebuilder</Link>
          <Link className="btn btn-outline" to="/guidance">Get Guidance</Link>
        </div>

        <div style={{ marginTop: 16 }}><CategoryChips active={category} onChange={setCategory} /></div>
        <div className="toolbar">
          <input className="input" type="search" placeholder="Search by title or organisation" aria-label="Search opportunities"
            value={query} onChange={(e) => setQuery(e.target.value)} />
          <select className="input" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort by">
            <option value="match">Best match</option>
            <option value="deadline">Nearest deadline</option>
            <option value="trust">Highest trust</option>
          </select>
        </div>

        {opps.loading ? <Loader /> : opps.error ? <ErrorMessage message={opps.error} /> : (
          <div className="dash-grid">
            <section className="opp-list" aria-label="Opportunities">
              {visible.length
                ? visible.map((o) => <OpportunityCard key={o.opportunity_id} opp={o} />)
                : <div className="card"><p>No opportunities match your filters.</p><p className="muted">Try another category or clear the search.</p></div>}
            </section>
            <aside className="card stack" aria-label="Upcoming deadlines" style={{ alignSelf: "start" }}>
              <h2>Upcoming Deadlines</h2>
              {upcoming.map((o) => <DeadlineItem key={o.opportunity_id} opp={o} />)}
            </aside>
          </div>
        )}
      </main>
    </>
  );
}
