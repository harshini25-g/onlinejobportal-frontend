import { createContext, useState, useContext, useEffect } from 'react';
import { authService } from '../services/authService';
import { useLocation } from 'react-router-dom';
import { useNotification } from './NotificationContext';

const AuthContext = createContext();

export const useAuth = () => {
    return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token'));

    const location = useLocation();
    const { success, error: showError, info } = useNotification();
    const successMessage = location.state?.message;
    useEffect(() => {
        if (successMessage) {
            success(successMessage);
            window.history.replaceState({}, document.title);
        }
    }, [successMessage, success]);


    const login = async (email, password) => {
        try {
            const result = await authService.login(email, password);
            if (result.success) {
                setUser(result.user);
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
                setUser(result.user);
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
                setUser(result.user);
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