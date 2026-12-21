// Profile % complete across core, links, skills, experience, achievements, and preferences
export const completeness = (p = {}) => {
  const checks = [
    p.full_name,
    p.headline,
    p.email,
    p.location,
    p.bio,
    p.college,
    p.branch,
    p.year,
    p.cgpa,
    p.goal_profession,
    p.github || p.linkedin || p.portfolio,
    p.skills?.length,
    p.tools?.length,
    p.soft_skills?.length,
    p.projects?.length,
    p.experience?.length || p.completed?.length,
    p.achievements?.length,
    p.certificates?.length,
    p.leadership?.length,
    p.languages?.length,
    p.interests?.length,
    p.preferred_types?.length,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
};

// Detailed 6-axis profile readiness breakdown (0-100 each) for Analytics Radar chart
export const profileBreakdown = (p = {}) => {
  const clamp = (n) => Math.max(0, Math.min(100, Math.round(n)));
  const academics = clamp(
    (p.college ? 25 : 0) +
      (p.branch ? 15 : 0) +
      (p.year ? 10 : 0) +
      (p.cgpa ? (Number(p.cgpa) / 10) * 50 : 0)
  );
  const skillsScore = clamp(
    Math.min(60, (p.skills?.length || 0) * 8) +
      Math.min(25, (p.tools?.length || 0) * 5) +
      Math.min(15, (p.soft_skills?.length || 0) * 4)
  );
  const projectsScore = clamp(Math.min(100, (p.projects?.length || 0) * 34));
  const expCount = (p.experience?.length || 0) + (p.completed?.length || 0);
  const experienceScore = clamp(Math.min(100, expCount * 38));
  const achieveCount = (p.achievements?.length || 0) + (p.certificates?.length || 0);
  const achievementsScore = clamp(Math.min(100, achieveCount * 24));
  const depthScore = clamp(
    (p.bio ? 22 : 0) +
      (p.headline ? 14 : 0) +
      (p.github ? 14 : 0) +
      (p.linkedin ? 14 : 0) +
      (p.portfolio ? 10 : 0) +
      (p.leadership?.length ? 14 : 0) +
      (p.languages?.length ? 12 : 0)
  );

  return [
    { axis: "Academics", score: academics, benchmark: 82 },
    { axis: "Core Skills", score: skillsScore, benchmark: 86 },
    { axis: "Projects", score: projectsScore, benchmark: 80 },
    { axis: "Experience", score: experienceScore, benchmark: 74 },
    { axis: "Achievements", score: achievementsScore, benchmark: 70 },
    { axis: "Profile Depth", score: depthScore, benchmark: 85 },
  ];
};
