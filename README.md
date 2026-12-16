# OpportunityDNA — Frontend (Login, Dashboard, Opportunity Detail)

React 18 + Vite + React Router + Axios. Plain CSS with design tokens in `src/styles/tokens.css`.

## Run
```bash
npm install
cp .env.example .env     # set VITE_API_URL if your backend is not on :8000
npm run dev
```
Open http://localhost:5173. If the backend is offline, login enters **demo mode** and every page uses `src/mockData`.

## Pages (all done)
Login, Signup, Onboarding (resume upload + form), Dashboard, Opportunity Detail (match, gaps, eligibility,
time-to-ready, resources, trust panel, report, mark as completed), Profile, Analytics (Plotly), Resume Rebuilder
(Download PDF = browser print), Guidance (roadmap + Help me decide).

## API shapes added for the backend team
- `GET /students/me`: {full_name, college, branch, year, cgpa, goal_profession, skills[], interests[], preferred_types[],
  projects[{title, description}], certificates[{title, issuer, date, url}], completed[{title, organization, date}]}
- `POST /students/me/resume` (multipart field `file`): returns the same profile fields, parsed
- `GET /analytics/me`: {readiness_score, skill_gaps[{skill, count, boost?, reason?}], score_distribution[{range, count}],
  skill_growth[{month, skills}], completed, pending}
- `POST /guidance/path` {goal}: {goal, milestones[{title, weeks, skills[], opportunity_types[]}]}
- `GET /guidance/suggestions`: [{career, fit, why}]
- `GET /resume/me`: same fields as /students/me
Every page falls back to `src/mockData` when the API is unreachable.

## Deploy (Vercel)
Root directory `frontend`, framework Vite, env `VITE_API_URL`. `vercel.json` handles page refreshes.
