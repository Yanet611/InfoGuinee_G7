import React, { createContext, useContext, useState, useEffect } from 'react';
import client from '../api/client';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const savedUser = localStorage.getItem('user');
        if (savedUser) setUser(JSON.parse(savedUser));
        setLoading(false);
    }, []);

    const login = async ({ email, password }) => {
        try {
            const res = await client.post('login/', { email, password });
            if (res.data.success) {
                const userData = res.data.user;
                setUser(userData);
                localStorage.setItem('user', JSON.stringify(userData));
                return { success: true };
            }
            return { success: false, message: res.data.error || "Échec de la connexion" };
        } catch (err) {
            return { success: false, message: err.response?.data?.error || "Erreur réseau ou serveur" };
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('user');
    };

    const registerStep1 = async (formData) => {
        try {
            const res = await client.post('register/step1/', formData);
            return res.data;
        } catch (err) {
            return { success: false, error: err.response?.data?.error || "Erreur d'inscription" };
        }
    };

    const registerStep2 = async (uid, preferences) => {
        try {
            const res = await client.post('register/step2/', { uid, preferences });
            return res.data;
        } catch (err) {
            return { success: false, error: err.response?.data?.error || "Erreur preferences" };
        }
    };

    const setUserAndLocalStorage = (userData) => {
        setUser(userData);
        if (userData) {
            localStorage.setItem('user', JSON.stringify(userData));
        } else {
            localStorage.removeItem('user');
        }
    };

    return (
        <AuthContext.Provider value={{ user, setUser: setUserAndLocalStorage, login, logout, registerStep1, registerStep2, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
