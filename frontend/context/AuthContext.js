// context/AuthContext.js
import React, { createContext, useState, useEffect } from 'react';
import api from '../services/api';
import { useRouter } from 'next/router';

// Initial state and context creation
const AuthContext = createContext({
    user: null,
    token: null,
    loading: false,
    error: null,
    login: (username, password) => {},
    logout: () => {},
});

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const router = useRouter();

    // --- 1. Load persisted state from localStorage on mount ---
    useEffect(() => {
        const storedToken = localStorage.getItem('jwt_token');
        if (storedToken) {
            setToken(storedToken);
            // After setting token, fetch user details to validate and get role
            fetchUser(storedToken);
        } else {
            setLoading(false);
        }
    }, []);

    // --- 2. Fetch User Details (using token) ---
    const fetchUser = async (authToken) => {
        try {
            // Set token globally in axios headers for this request
            api.defaults.headers.Authorization = `Bearer ${authToken}`;
            
            const res = await api.get('/auth/me'); // Utilize GET /auth/me endpoint
            setUser(res.data);
            setLoading(false);
            if (res.data.role === 'admin') {
                router.push('/dashboard');
            } else {
                router.push('/feedback');
            }
        } catch (err) {
            console.error("Token validation failed:", err);
            // If token is invalid/expired, clear state
            logout();
        }
    };

    // --- 3. Local Login Handler (Username/Password) ---
    const login = async (username, password) => {
        setLoading(true);
        setError(null);
        try {
            const res = await api.post('/auth/login', { username, password });
            const { token: newToken, ...userData } = res.data;
            
            // Store token and update state
            localStorage.setItem('jwt_token', newToken);
            setToken(newToken);
            setUser(userData);
            
            // Redirect based on role
            if (userData.role === 'admin') {
                router.push('/dashboard');
            } else {
                router.push('/feedback');
            }
        } catch (err) {
            const errMsg = err.response?.data?.message || 'Login failed. Check credentials.';
            setError(errMsg);
            localStorage.removeItem('jwt_token');
            setToken(null);
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    // --- 4. Logout Handler ---
    const logout = () => {
        localStorage.removeItem('jwt_token');
        setToken(null);
        setUser(null);
        // Clear global Axios header
        delete api.defaults.headers.Authorization;
        router.push('/');
    };

    // Google OAuth Callback Handler (called by the frontend router)
    useEffect(() => {
        // Simple client-side check for token in URL hash/query after OAuth redirect
        const params = new URLSearchParams(window.location.search);
        const oauthToken = params.get('token'); 
        
        if (oauthToken) {
            localStorage.setItem('jwt_token', oauthToken);
            setToken(oauthToken);
            // Use replace to clean the URL after successful login
            router.replace('/dashboard'); 
            fetchUser(oauthToken);
        }
    }, [router]);


    const value = {
        user,
        token,
        loading,
        error,
        login,
        logout,
    };

    return (
        <AuthContext.Provider value={value}>
            {/* Don't render children until we've tried to load user data */}
            {!loading && children} 
        </AuthContext.Provider>
    );
};

export default AuthContext;