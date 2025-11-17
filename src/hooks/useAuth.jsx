import { createContext, useState, useContext, useEffect } from 'react';
import { authService } from '../services/authService';
import { jwtDecode } from 'jwt-decode';
 
const AuthContext = createContext();
 
export const useAuth = () => {
  return useContext(AuthContext);
};
 
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));
 
  useEffect(() => {
    initializeAuth();
  }, []);
 
  const initializeAuth = async () => {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      try {
        const decoded = jwtDecode(storedToken);
        const userData = await authService.validateToken(storedToken);
        
        if (userData.valid) {
          setUser({
            email: decoded.sub,
            role: decoded.roles[0],
            userId: decoded.id,
            name: decoded.username
          });
          setToken(storedToken);
          authService.setAuthToken(storedToken);
        } else {
          logout();
        }
      } catch (error) {
        console.error('Token validation failed:', error);
        logout();
      }
    }
    setLoading(false);
  };
 
  const login = async (email, password) => {
    try {
      const result = await authService.login(email, password);
      if (result.success) {
        const decoded = jwtDecode(result.token);
        setUser({
          email: decoded.sub,
          role: decoded.roles[0],
          userId: decoded.id,
          name: decoded.username
        });
        setToken(result.token);
        localStorage.setItem('token', result.token);
        authService.setAuthToken(result.token);
        return { success: true };
      }
      return { success: false, message: result.message };
    } catch (error) {
      return { success: false, message: 'Login failed' };
    }
  };
 
  const registerCandidate = async (userData) => {
    try {
      const result = await authService.registerCandidate(userData);
      if (result.success) {
        return { success: true };
      }
      return { success: false, message: result.message };
    } catch (error) {
      return { success: false, message: 'Candidate Registration failed' };
    }
  };
 
  const registerAdmin = async (userData) => {
    try {
      const result = await authService.registerAdmin(userData);
      if (result.success) {
        return { success: true };
      }
      return { success: false, message: result.message };
    } catch (error) {
      return { success: false, message: 'Admin Registration failed' };
    }
  };
 
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    authService.removeAuthToken();
  };
 
  const value = {
    user,
    token,
    loading,
    login,
    registerCandidate,
    registerAdmin,
    logout,
    isAuthenticated: !!user
  };
 
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};




