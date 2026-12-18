
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import { useLocation } from "react-router-dom";

const AuthContext = createContext(null);

function getSavedUser() {
  try {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const location = useLocation();

  const [token, setToken] = useState(
    () => localStorage.getItem("accessToken")
  );

  const [user, setUser] = useState(getSavedUser);
  const [loading, setLoading] = useState(false);

  // Sync existing login/OTP flow after navigation.
  useEffect(() => {
    setToken(localStorage.getItem("accessToken"));
    setUser(getSavedUser());
  }, [location.pathname]);

  const login = (accessToken, userData) => {
    localStorage.setItem("accessToken", accessToken);

    if (userData) {
      localStorage.setItem("user", JSON.stringify(userData));
    }

    setToken(accessToken);
    setUser(userData || null);
  };

  const logout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");

    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, token, login, logout, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
