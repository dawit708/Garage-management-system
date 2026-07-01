import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

// 1. Create the Context
const AuthContext = createContext(null);

// 2. Create the Provider Component
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('adminToken') || null);
    const [loading, setLoading] = useState(true);

    // Synchronize authentication state on initial application load
    useEffect(() => {
        const initializeAuth = () => {
            const storedUser = localStorage.getItem('user');
            const storedToken = localStorage.getItem('adminToken');

            if (storedUser && storedToken) {
                setUser(JSON.parse(storedUser));
                setToken(storedToken);
            }
            setLoading(false);
        };
        initializeAuth();
    }, []);

    // Login function to handle authentication and update states globally
    const login = async (email, password) => {
        setLoading(true);
        try {
            const res = await axios.post('http://localhost:5000/api/auth/login', { email, password });
            
            if (res.data && res.data.token) {
                const userPayload = res.data.user;
                const tokenPayload = res.data.token;

                // Update LocalStorage
                localStorage.setItem('adminToken', tokenPayload);
                localStorage.setItem('user', JSON.stringify(userPayload));

                // Update React State
                setToken(tokenPayload);
                setUser(userPayload);

                return userPayload; // Return user object so the Login UI can redirect based on role
            } else {
                throw new Error('Token payload missing from server response');
            }
        } catch (error) {
            throw error; // Let the Login component catch and display the error message
        } finally {
            setLoading(false);
        }
    };

    // Logout function to clear everything cleanly
    const logout = () => {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, token, loading, login, logout }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

// 3. Create a custom hook for easy access across any dashboard component
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be utilized within an AuthProvider structural wrapper');
    }
    return context;
};