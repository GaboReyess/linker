import { createContext, useContext } from "react";

export const ProfileContext = createContext({
  profile: null,
  loadingProfile: false,
  refreshProfile: async () => {},
  updateLocalProfile: () => {},
});

export const useProfile = () => useContext(ProfileContext);
