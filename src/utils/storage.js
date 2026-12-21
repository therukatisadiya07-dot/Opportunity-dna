// Shared client-side persistence & cross-component sync for demo/offline-first experience

export const PROFILE_KEY = "odna_profile_override";
export const AVATAR_KEY = "odna_avatar";
export const SAVED_KEY = "odna_saved_opps";
export const STATUS_KEY = "odna_app_status";

export function emitSync(eventName) {
  window.dispatchEvent(new CustomEvent(eventName));
}

export function readProfileOverride() {
  try {
    const raw = JSON.parse(localStorage.getItem(PROFILE_KEY) || "null");
    return raw && typeof raw === "object" ? raw : null;
  } catch {
    return null;
  }
}

export function writeProfileOverride(patch) {
  try {
    const prev = readProfileOverride() || {};
    const next = { ...prev, ...patch };
    localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
    if (next.full_name) localStorage.setItem("user_name", next.full_name);
    emitSync("odna_profile_updated");
    return next;
  } catch {
    return patch;
  }
}

export function mergeProfile(baseProfile) {
  const override = readProfileOverride();
  if (!override) return baseProfile;
  const pickArr = (key) =>
    Array.isArray(override[key]) ? override[key] : (Array.isArray(baseProfile?.[key]) ? baseProfile[key] : []);
  return {
    ...(baseProfile || {}),
    ...override,
    skills: pickArr("skills"),
    tools: pickArr("tools"),
    soft_skills: pickArr("soft_skills"),
    languages: pickArr("languages"),
    projects: pickArr("projects"),
    experience: pickArr("experience"),
    achievements: pickArr("achievements"),
    certificates: pickArr("certificates"),
    leadership: pickArr("leadership"),
    interests: pickArr("interests"),
    preferred_types: pickArr("preferred_types"),
    completed: pickArr("completed"),
  };
}

export function readAvatar() {
  try {
    return localStorage.getItem(AVATAR_KEY) || "";
  } catch {
    return "";
  }
}

export function writeAvatar(dataUrl) {
  try {
    if (dataUrl) localStorage.setItem(AVATAR_KEY, dataUrl);
    else localStorage.removeItem(AVATAR_KEY);
    emitSync("odna_avatar_updated");
  } catch {
    throw new Error("Photo is too large to save locally. Try a smaller image (under 1.5 MB).");
  }
}

export function readSavedIds() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVED_KEY) || "[]");
    return Array.isArray(raw) ? raw.map(String) : [];
  } catch {
    return [];
  }
}

export function toggleSavedId(id) {
  const sid = String(id);
  const current = readSavedIds();
  const exists = current.includes(sid);
  const next = exists ? current.filter((x) => x !== sid) : [sid, ...current];
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(next));
    emitSync("odna_saved_updated");
  } catch {
    /* ignore */
  }
  return !exists;
}

export function readStatuses() {
  try {
    const raw = JSON.parse(localStorage.getItem(STATUS_KEY) || "{}");
    return raw && typeof raw === "object" ? raw : {};
  } catch {
    return {};
  }
}

export function setOpportunityStatus(id, status) {
  const sid = String(id);
  const current = readStatuses();
  const next = { ...current };
  if (!status || status === "none") delete next[sid];
  else next[sid] = status;
  try {
    localStorage.setItem(STATUS_KEY, JSON.stringify(next));
    emitSync("odna_status_updated");
  } catch {
    /* ignore */
  }
  return next;
}

// Recompute personalized match & skill overlap whenever profile skills change locally
export function enrichOpportunityWithSkills(opp, skills = []) {
  const ownLower = new Set(skills.map((s) => String(s).trim().toLowerCase()).filter(Boolean));
  const pool = [...new Set([...(opp.matched_skills || []), ...(opp.missing_skills || [])])];
  if (!pool.length || !skills.length) return opp;

  const matched = pool.filter((s) => ownLower.has(s.toLowerCase()));
  const missing = pool.filter((s) => !ownLower.has(s.toLowerCase()));
  const match_score = Math.round((matched.length / pool.length) * 100);
  return { ...opp, matched_skills: matched, missing_skills: missing, match_score };
}
