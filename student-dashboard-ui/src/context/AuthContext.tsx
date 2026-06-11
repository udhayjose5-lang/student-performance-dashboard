import { createContext, useContext, useState, ReactNode, useEffect } from 'react';

interface AuthContextType {
  isLoggedIn: boolean;
  isFilesUploaded: boolean;
  user: { email: string; name: string } | null;
  login: (email: string, password: string, name: string) => boolean;
  logout: () => void;
  markFilesUploaded: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isFilesUploaded, setIsFilesUploaded] = useState(false);
  const [user, setUser] = useState<{ email: string; name: string } | null>(null);

  // Check localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const uploadedStatus = localStorage.getItem('filesUploaded');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setIsLoggedIn(true);
        if (uploadedStatus === 'true') {
          setIsFilesUploaded(true);
        }
      } catch (error) {
        console.error('Failed to parse stored user:', error);
        localStorage.removeItem('user');
      }
    }
  }, []);

  const login = (email: string, password: string, name: string): boolean => {
    // Simple validation - in production, this would call a backend API
    if (email && password && name && password.length >= 6) {
      const userData = { email, name };
      setUser(userData);
      setIsLoggedIn(true);
      localStorage.setItem('user', JSON.stringify(userData));
      setIsFilesUploaded(false); // Reset upload status on new login
      localStorage.removeItem('filesUploaded');
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    setIsLoggedIn(false);
    setIsFilesUploaded(false);
    localStorage.removeItem('user');
    localStorage.removeItem('filesUploaded');
  };

  const markFilesUploaded = () => {
    setIsFilesUploaded(true);
    localStorage.setItem('filesUploaded', 'true');
  };

  return (
    <AuthContext.Provider value={{ isLoggedIn, isFilesUploaded, user, login, logout, markFilesUploaded }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
