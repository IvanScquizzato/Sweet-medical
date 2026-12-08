import { API_BASE_URL } from '../config/apiConfig.js';
import { apiClient, setAccessToken } from './apiClient.js';

const mapUser = (user) => ({
    usuarioId: user.idUsuario,
    nombreUsuario: user.nombreUsuario,
    rol: user.rol,
    medicoId: user.medicoId,
    pacienteId: user.pacienteId,
});

export const authService = {
    login: async (nombreUsuario, password) => {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nombreUsuario, password }),
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.message || err.error || 'Credenciales inválidas');
        }
        const data = await response.json();
        setAccessToken(data.accessToken);
        return mapUser(data.user);
    },

    // Renueva la sesión usando la cookie HttpOnly (por ejemplo tras un F5)
    refresh: async () => {
        const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
            method: 'POST',
            credentials: 'include',
        });
        if (!response.ok) return null;
        const data = await response.json();
        setAccessToken(data.accessToken);
        return mapUser(data.user);
    },

    logout: async () => {
        try {
            await apiClient('/auth/logout', { method: 'POST' });
        } finally {
            setAccessToken(null);
        }
    },
};
