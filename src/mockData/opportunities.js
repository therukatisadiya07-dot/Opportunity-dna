// Realistic demo data (same items as the Stitch design). Used when the API is offline.
const yt = (skill, title, channel, duration) => ({
  skill, title, platform: `YouTube · ${channel}`, duration,
  url: `https://www.youtube.com/results?search_query=${encodeURIComponent(title)}`,
});

export const opportunities = [
  {
    opportunity_id: 1, type: "Internships", title: "Software Engineering Intern — Core Platform",
    organization: "Stripe", location: "Bengaluru, Hybrid", stipend: "₹85,000 / month",
    description: "Join the Core Platform team to build resilient developer APIs, internal dashboards and payment workflow tooling.",
    match_score: 88, matched_skills: ["Python", "React", "REST APIs", "Git", "SQL"], missing_skills: ["TypeScript", "Docker"],
    deadline: "2026-12-28", apply_url: "https://stripe.com/jobs",
    trust_score: 96, trust_label: "Verified",
    trust_reasons: ["Posted on the official company careers page", "Company domain registered for 10+ years", "No fee or WhatsApp-only contact"],
    eligibility: [
      { label: "Pre-final / 3rd year B.Tech or B.E. student", status: "pass" },
      { label: "Minimum CGPA of 7.5", status: "pass" },
      { label: "Demonstrated full-stack project experience", status: "pass" },
      { label: "Familiarity with containerized deployments (Docker)", status: "warn" },
    ],
    readiness_plan: [
      { title: "Learn TypeScript fundamentals", detail: "Convert one React component in your portfolio to TypeScript with strict types.", days: 3 },
      { title: "Containerize a FastAPI + React app", detail: "Write a Dockerfile and docker-compose.yml for Campus Event Hub.", days: 2 },
      { title: "Practice API design & system basics", detail: "Review idempotency keys, pagination and rate limiting patterns.", days: 4 },
    ],
    resources: [
      yt("TypeScript", "TypeScript Full Course for Beginners", "freeCodeCamp", "1h 40m"),
      yt("Docker", "Docker Tutorial for Beginners", "TechWorld with Nana", "3h 10m"),
    ],
  },
  {
    opportunity_id: 2, type: "Scholarships", title: "Merit-Cum-Means STEM Excellence Scholarship",
    organization: "Infosys Foundation", location: "India", stipend: "₹1,00,000 / year",
    description: "Annual scholarship for high-performing STEM undergraduates with demonstrated financial need.",
    match_score: 91, matched_skills: ["Academic record", "Project portfolio"], missing_skills: ["Community Leadership Essay"],
    deadline: "2027-01-10", apply_url: "https://www.infosys.com/infosys-foundation.html",
    trust_score: 94, trust_label: "Verified",
    trust_reasons: ["Listed on the official foundation website", "No application fee"],
    eligibility: [
      { label: "Full-time undergraduate in a STEM branch", status: "pass" },
      { label: "Minimum CGPA of 8.0", status: "pass" },
      { label: "Family income certificate", status: "warn" },
    ],
    readiness_plan: [
      { title: "Draft the community leadership essay", detail: "Write 500 words on a campus initiative you led or contributed to.", days: 3 },
      { title: "Collect documents", detail: "Income certificate, marksheets and college bonafide letter.", days: 4 },
    ],
    resources: [yt("Essay writing", "How to Write a Scholarship Essay", "Scholarship Academy", "18m")],
  },
  {
    opportunity_id: 3, type: "Research", title: "Undergraduate Research Fellowship — Applied NLP",
    organization: "IIT Research Center", location: "Chennai, On-site", stipend: "₹30,000 / month",
    description: "Ten-week fellowship working with faculty on low-resource language models and evaluation.",
    match_score: 68, matched_skills: ["Python", "SQL", "Git"], missing_skills: ["Transformers", "PyTorch", "Academic Writing"],
    deadline: "2026-12-24", apply_url: "https://www.iitm.ac.in",
    trust_score: 91, trust_label: "Verified",
    trust_reasons: ["Hosted on an .ac.in institutional domain", "Faculty contact is publicly listed"],
    eligibility: [
      { label: "2nd, 3rd or 4th year undergraduate", status: "pass" },
      { label: "Minimum CGPA of 8.0", status: "pass" },
      { label: "Prior ML project or coursework", status: "warn" },
    ],
    readiness_plan: [
      { title: "PyTorch basics", detail: "Train a small classifier end to end.", days: 3 },
      { title: "Understand Transformers", detail: "Read 'Attention Is All You Need' and a visual explainer.", days: 4 },
      { title: "Write a one-page research statement", detail: "Explain your interest and relevant projects.", days: 2 },
    ],
    resources: [
      yt("PyTorch", "PyTorch for Deep Learning", "freeCodeCamp", "2h 30m"),
      yt("Transformers", "Transformer Neural Networks Explained", "StatQuest", "36m"),
    ],
  },
  {
    opportunity_id: 4, type: "Training", title: "Cloud & Kubernetes Accelerator Bootcamp",
    organization: "Linux Foundation Training", location: "Online", stipend: "Free for students",
    description: "Four-week hands-on programme covering containers, orchestration and cloud-native deployment.",
    match_score: 54, matched_skills: ["Git", "Python"], missing_skills: ["Docker", "Kubernetes", "Linux CLI"],
    deadline: "2027-01-18", apply_url: "https://training.linuxfoundation.org",
    trust_score: 88, trust_label: "Verified",
    trust_reasons: ["Official Linux Foundation domain", "Well-known training provider"],
    eligibility: [
      { label: "Open to all college students", status: "pass" },
      { label: "Basic command-line comfort", status: "warn" },
    ],
    readiness_plan: [
      { title: "Linux command line basics", detail: "Files, permissions, pipes and shell scripting.", days: 5 },
      { title: "Docker fundamentals", detail: "Images, containers and volumes.", days: 4 },
    ],
    resources: [yt("Docker", "Docker Tutorial for Beginners", "TechWorld with Nana", "3h 10m")],
  },
  {
    opportunity_id: 5, type: "Hackathons", title: "Global Youth AI & Climate Hackathon",
    organization: "UN Innovation Lab", location: "Online", stipend: "Prizes up to $5,000",
    description: "48-hour online hackathon building AI tools for climate resilience. Teams of 2–4.",
    match_score: 79, matched_skills: ["Python", "React", "REST APIs"], missing_skills: ["Data Visualization"],
    deadline: "2026-12-20", apply_url: "https://devpost.com",
    trust_score: 82, trust_label: "Likely genuine",
    trust_reasons: ["Hosted on a well-known hackathon platform", "Organiser has a verified profile"],
    eligibility: [{ label: "Students aged 18+", status: "pass" }, { label: "Team of 2–4 members", status: "warn" }],
    readiness_plan: [{ title: "Learn Plotly / D3 basics", detail: "Build one chart from a public climate dataset.", days: 3 }],
    resources: [yt("Data Visualization", "Data Visualization with Python", "Corey Schafer", "45m")],
  },
  {
    opportunity_id: 6, type: "Competitions", title: "National Collegiate Coding & Systems Cup",
    organization: "ACM Student Chapter", location: "Hyderabad, On-site", stipend: "Certificates + prizes",
    description: "Two-round competitive programming and systems design contest for undergraduates.",
    match_score: 72, matched_skills: ["Python", "SQL", "Git"], missing_skills: ["Data Structures", "System Design"],
    deadline: "2027-01-05", apply_url: "https://www.acm.org",
    trust_score: 76, trust_label: "Likely genuine",
    trust_reasons: ["Run by a recognised professional body", "Free registration"],
    eligibility: [{ label: "Undergraduate students only", status: "pass" }],
    readiness_plan: [
      { title: "Revise core data structures", detail: "Arrays, hash maps, trees and graphs.", days: 6 },
      { title: "Study system design basics", detail: "Load balancing, caching and databases.", days: 4 },
    ],
    resources: [yt("System Design", "System Design for Beginners", "ByteByteGo", "1h 5m")],
  },
];
