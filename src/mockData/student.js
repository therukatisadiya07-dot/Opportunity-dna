export const student = {
  full_name: "Aarav Sharma",
  college: "National Institute of Technology",
  branch: "Computer Science & Engineering",
  year: "3rd Year",
  cgpa: 8.6,
  goal_profession: "Full-stack Developer",
  skills: ["Python", "React", "JavaScript", "SQL", "Git", "REST APIs"],
  projects: [{ title: "Campus Event Hub", description: "Full-stack event discovery app for student clubs built with React and FastAPI." }],
  interests: ["Web development", "Open source", "AI"],
  preferred_types: ["Internships", "Hackathons", "Research"],
  certificates: [
    { title: "Python for Everybody", issuer: "Coursera", date: "2026-08-14", url: "#" },
    { title: "Smart India Hackathon Participant", issuer: "Govt. of India", date: "2026-03-02", url: "#" },
  ],
  completed: [{ title: "Web Development Intern", organization: "TechNova Labs", date: "2026-07-30" }],
};

// Used when the resume-parse endpoint is offline (demo)
export const parsedResume = {
  full_name: "Aarav Sharma", college: "National Institute of Technology", branch: "Computer Science & Engineering",
  year: "3rd Year", cgpa: 8.6, skills: ["Python", "React", "SQL", "Git"],
  projects: [{ title: "Campus Event Hub", description: "Event discovery app for student clubs." }],
};
