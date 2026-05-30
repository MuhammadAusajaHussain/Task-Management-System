import { createContext, useContext, useEffect, useState } from "react";
import { getUser } from "../utils/auth";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const loggedInUser = getUser();
    if (loggedInUser) {
      setUser({ ...loggedInUser, token: localStorage.getItem("token") });
    } else {
      logout();
    }
  }, []);

  const login = (token) => {
    localStorage.setItem("token", token);
    const loggedInUser = getUser();
    if (loggedInUser) {
      setUser({ ...loggedInUser, token });
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);