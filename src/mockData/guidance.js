export const GOALS = ["Full-stack Developer", "Data Scientist", "Machine Learning Engineer", "Cloud / DevOps Engineer", "Product Manager", "Cybersecurity Analyst", "UI/UX Designer"];

export const careerSuggestions = [
  { career: "Full-stack Developer", fit: 88, why: "Strong React, Python and REST API skills, plus a full-stack project." },
  { career: "Cloud / DevOps Engineer", fit: 71, why: "Good Git and Python base. Docker and Kubernetes are the main gaps." },
  { career: "Machine Learning Engineer", fit: 64, why: "Python and SQL help. PyTorch and maths foundations are missing." },
  { career: "Data Scientist", fit: 60, why: "SQL and Python match. Statistics and visualisation need work." },
];

export const skillProgress = [
  { skill: "React", before: 60, after: 75 },
  { skill: "REST APIs", before: 50, after: 70 },
  { skill: "Git", before: 55, after: 65 },
];

// Local fallback roadmap when POST /guidance/path is offline
export const buildRoadmap = (goal) => ({
  goal,
  milestones: [
    { title: "Build strong fundamentals", weeks: "Weeks 1-4", skills: ["Core language", "Git", "Data structures"], opportunity_types: ["Training"] },
    { title: "Build real projects", weeks: "Weeks 5-10", skills: ["Frameworks", "APIs", "Databases"], opportunity_types: ["Hackathons", "Competitions"] },
    { title: "Gain industry exposure", weeks: "Weeks 11-18", skills: ["Docker", "Cloud basics", "Teamwork"], opportunity_types: ["Internships"] },
    { title: "Specialise and apply", weeks: "Weeks 19-24", skills: [`Advanced ${goal} skills`, "Interview prep"], opportunity_types: ["Internships", "Research"] },
  ],
});
