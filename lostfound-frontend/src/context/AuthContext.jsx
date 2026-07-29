import { createContext, useState } from "react";
import {
  getStoredSession,
  login as loginRequest,
  logout as logoutRequest,
  register as registerRequest,
} from "../services/auth";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(() => getStoredSession());

  const login = async (credentials) => {
    const nextSession = await loginRequest(credentials);
    setSession(nextSession);
    return nextSession;
  };

  const register = async (payload) => {
    const result = await registerRequest(payload);

    if (result.token && result.user) {
      setSession(result);
    }

    return result;
  };

  const logout = () => {
    logoutRequest();
    setSession({ token: null, user: null });
  };

  const value = {
    token: session.token,
    user: session.user,
    isAuthenticated: Boolean(session.token && session.user),
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
