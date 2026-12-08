import React, { createContext, useState, useEffect, useCallback, useRef } from 'react';
import { authService } from '../services/authService.js';
import { setOnSessionExpired } from '../services/apiClient.js';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const login = useCallback(async (nombreUsuario, password) => {
        const loggedUser = await authService.login(nombreUsuario, password);
        setUser(loggedUser);
        return loggedUser;
    }, []);

    const logout = useCallback(async () => {
        await authService.logout();
        setUser(null);
    }, []);

    // React.StrictMode monta el efecto dos veces en desarrollo; sin esta guarda,
    // se disparan dos /auth/refresh casi simultáneos y, por la rotación del refresh
    // token, el segundo usa un token ya revocado por el primero y termina borrando
    // la cookie que el primero acababa de dejar válida.
    const yaHidrato = useRef(false);

    useEffect(() => {
        setOnSessionExpired(() => setUser(null));

        if (yaHidrato.current) return;
        yaHidrato.current = true;

        const hidratarSesion = async () => {
            try {
                const refreshedUser = await authService.refresh();
                setUser(refreshedUser);
            } catch {
                setUser(null);
            } finally {
                setIsLoading(false);
            }
        };
        hidratarSesion();
    }, []);

    const value = {
        user,
        isLoading,
        isAuthenticated: Boolean(user),
        login,
        logout,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
