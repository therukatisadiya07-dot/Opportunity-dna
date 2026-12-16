// Profile % complete: share of the 10 key fields that are filled in
export const completeness = (p = {}) => {
  const checks = [p.full_name, p.college, p.branch, p.year, p.cgpa, p.goal_profession,
    p.skills?.length, p.projects?.length, p.interests?.length, p.preferred_types?.length];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
};
