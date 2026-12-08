import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const readStoredAuth = () => {
  try {
    const raw = localStorage.getItem('swiftparcel_auth');
    return raw ? JSON.parse(raw) : { customer: null, token: null, role: null };
  } catch {
    return { customer: null, token: null, role: null };
  }
};

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readStoredAuth);

  const login = (customer, token) => {
    const nextAuth = {
      customer,
      token,
      role: customer?.role || null,
    };
    localStorage.setItem('swiftparcel_auth', JSON.stringify(nextAuth));
    setAuth(nextAuth);
  };

  const logout = () => {
    localStorage.removeItem('swiftparcel_auth');
    setAuth({ customer: null, token: null, role: null });
  };

  return (
    <AuthContext.Provider value={{ ...auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
