import { Session } from "@supabase/supabase-js";
import { createContext, useContext } from "react";
import { Profile } from "../types";

export type AuthData = {
  session?: Session | null;
  profile: Profile | null;
  isLoading: boolean;
  isLoggedIn: boolean;
};

export const AuthContext = createContext<AuthData>({
  session: undefined,
  profile: null,
  isLoading: true,
  isLoggedIn: false,
});

export const useAuthContext = () => useContext(AuthContext);
