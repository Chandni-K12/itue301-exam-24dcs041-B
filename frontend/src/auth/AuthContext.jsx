import { createContext, useCallback, useContext, useState } from 'react';

const AuthContext = createContext(null);
const signedOut = { user: null, token: null, role: null };

export function useAuth() {
  return useContext(AuthContext);
}

export default function AuthProvider({ children }) {
  const [session, setSession] = useState(signedOut);

  function login({ user, token }) {
    setSession({ user, token, role: user.role });
  }

  const logout = useCallback(() => {
    setSession(signedOut);
  }, []);

  return (
    <AuthContext.Provider value={{ ...session, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
