// src/auth/AuthContext.jsx
import { createContext, useContext, useEffect, useState } from "react";
import { authApi, setAuthToken } from "../api/api";

const AuthContext = createContext();

export function useAuth() {
    return useContext(AuthContext);
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedToken = localStorage.getItem("token");
        const storedUser = localStorage.getItem("user");

        if (storedToken) {
            setToken(storedToken);
            setAuthToken(storedToken);
        }

        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }

        setLoading(false);
    }, []);

    const register = async (data) => {
        const response = await authApi.register(data);
        return response;
    };

    const login = async ({ email, password }) => {
        const response = await authApi.login({ email, password });

        const usuario = response.usuario;
        const newToken = response.token;

        setUser(usuario);
        setToken(newToken);
        setAuthToken(newToken);

        localStorage.setItem("user", JSON.stringify(usuario));
        localStorage.setItem("token", newToken);

        return usuario;
    };

    const logout = () => {
        setUser(null);
        setToken(null);
        setAuthToken(null);
        localStorage.removeItem("user");
        localStorage.removeItem("token");
    };

    const value = {
        user,
        token,
        loading,
        register,
        login,
        logout,
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
}
