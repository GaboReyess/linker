import { useCallback, useEffect, useState } from "react";
import { supabase } from "../services/supabaseClient";
import { ProfileContext } from "./profileContext";

const CACHE_PREFIX = "linker_profile_";

function readCachedProfile(userId) {
  if (!userId) return null;
  try {
    const raw = localStorage.getItem(`${CACHE_PREFIX}${userId}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeCachedProfile(userId, data) {
  if (!userId) return;
  try {
    if (data) {
      localStorage.setItem(`${CACHE_PREFIX}${userId}`, JSON.stringify(data));
    } else {
      localStorage.removeItem(`${CACHE_PREFIX}${userId}`);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function ProfileProvider({ session, children }) {
  const userId = session?.user?.id ?? null;
  const [profile, setProfile] = useState(() => readCachedProfile(userId));
  const [loadingProfile, setLoadingProfile] = useState(false);

  const fetchProfile = useCallback(async () => {
    if (!userId) {
      setProfile(null);
      return;
    }

    setLoadingProfile(true);
    const { data, error } = await supabase
      .from("profiles")
      .select("phone_number, name, lastname, photo_url")
      .eq("id", userId)
      .single();

    if (!error && data) {
      setProfile(data);
      writeCachedProfile(userId, data);
    }
    setLoadingProfile(false);
  }, [userId]);

  useEffect(() => {
    if (!userId) {
      setProfile(null);
      return;
    }

    const cached = readCachedProfile(userId);
    if (cached) {
      setProfile(cached);
    }
    fetchProfile();
  }, [userId, fetchProfile]);

  const updateLocalProfile = useCallback(
    (updater) => {
      setProfile((prev) => {
        const next = typeof updater === "function" ? updater(prev) : updater;
        if (userId) writeCachedProfile(userId, next);
        return next;
      });
    },
    [userId]
  );

  return (
    <ProfileContext.Provider
      value={{
        profile,
        loadingProfile,
        refreshProfile: fetchProfile,
        updateLocalProfile,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
}
