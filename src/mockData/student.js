export const student = {
  full_name: "Aarav Sharma",
  headline: "Full-stack Developer · CS Undergraduate building reliable web platforms",
  email: "aarav.sharma@nit.edu.in",
  phone: "+91 98765 43210",
  location: "Hyderabad, India",
  bio: "Computer science undergraduate focused on building fast, accessible full-stack web applications, developer tools, and applied AI workflows. Passionate about open source and shipping clean software end-to-end.",
  github: "https://github.com/aaravsharma",
  linkedin: "https://linkedin.com/in/aaravsharma",
  portfolio: "https://aaravsharma.dev",
  college: "National Institute of Technology",
  branch: "Computer Science & Engineering",
  year: "3rd Year",
  cgpa: 8.6,
  goal_profession: "Full-stack Developer",
  skills: ["Python", "React", "JavaScript", "SQL", "Git", "REST APIs"],
  tools: ["Node.js", "FastAPI", "PostgreSQL", "Vite", "Tailwind CSS", "Postman"],
  soft_skills: ["Problem Solving", "Technical Writing", "Team Collaboration", "Public Speaking"],
  languages: ["English (Fluent)", "Hindi (Native)", "Telugu (Conversational)"],
  projects: [
    {
      title: "Campus Event Hub",
      stack: "React, FastAPI, PostgreSQL",
      link: "https://github.com/aaravsharma/campus-event-hub",
      description: "Full-stack event discovery app for 40+ student clubs serving 2,400+ active campus users with RSVP tracking and instant search.",
    },
    {
      title: "QueryCraft SQL Sandbox",
      stack: "TypeScript, Node.js, SQLite",
      link: "https://github.com/aaravsharma/querycraft",
      description: "Browser-based interactive SQL playground helping undergraduates practice joins, indexing, and query optimization.",
    },
  ],
  experience: [
    {
      role: "Web Development Intern",
      organization: "TechNova Labs",
      duration: "May 2026 – Jul 2026",
      description: "Built reusable React dashboard widgets, reduced API latency by 32%, and wrote automated integration tests across 14 endpoints.",
    },
  ],
  achievements: [
    {
      title: "Finalist — Smart India Hackathon",
      issuer: "Ministry of Education Innovation Cell",
      date: "2026-03",
      description: "Selected among top 12 teams nationwide out of 480+ submissions for an accessible scholarship discovery prototype.",
    },
    {
      title: "Top 5% — Institute Coding League",
      issuer: "NIT CSE Society",
      date: "2025-11",
      description: "Solved algorithmic graph and dynamic programming challenges across 6 weekly rounds.",
    },
  ],
  leadership: [
    {
      role: "Technical Lead",
      organization: "Open Source Student Collective",
      duration: "Aug 2025 – Present",
      description: "Mentored 60+ juniors through Git workshops and coordinated 3 campus build-a-thons.",
    },
  ],
  interests: ["Web development", "Open source", "AI", "Developer Experience"],
  preferred_types: ["Internships", "Hackathons", "Research"],
  certificates: [
    { title: "Python for Everybody", issuer: "Coursera", date: "2026-08-14", url: "#" },
    { title: "Smart India Hackathon Participant", issuer: "Govt. of India", date: "2026-03-02", url: "#" },
  ],
  completed: [{ title: "Web Development Intern", organization: "TechNova Labs", date: "2026-07-30" }],
};

// Used when the resume-parse endpoint is offline (demo)
export const parsedResume = {
  full_name: "Aarav Sharma",
  college: "National Institute of Technology",
  branch: "Computer Science & Engineering",
  year: "3rd Year",
  cgpa: 8.6,
  skills: ["Python", "React", "SQL", "Git"],
  projects: [{ title: "Campus Event Hub", description: "Event discovery app for student clubs." }],
};
