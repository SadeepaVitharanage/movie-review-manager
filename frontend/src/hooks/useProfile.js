import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "movieWatchProfile";

const DEFAULT_PROFILE = {
  displayName: "Guest",
  avatar: "circle",
  bio: "",
  favoriteGenre: "",
  favoriteMovie: "",
  accent: "slate",
};

function loadProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return DEFAULT_PROFILE;
    return { ...DEFAULT_PROFILE, ...parsed };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function useProfile() {
  const [profile, setProfile] = useState(loadProfile);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage errors (private mode/quota) so the app still works.
    }
  }, [profile]);

  useEffect(() => {
    document.documentElement.setAttribute("data-accent", profile.accent || "slate");
  }, [profile.accent]);

  const updateProfile = useCallback((patch) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetProfile = useCallback(() => {
    setProfile(DEFAULT_PROFILE);
  }, []);

  return { profile, updateProfile, resetProfile, DEFAULT_PROFILE };
}
