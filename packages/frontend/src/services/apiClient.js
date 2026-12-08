import { API_BASE_URL } from '../config/apiConfig.js';

let accessToken = null;
let onSessionExpired = null;

export const setAccessToken = (token) => {
    accessToken = token;
};

export const getAccessToken = () => accessToken;

export const setOnSessionExpired = (callback) => {
    onSessionExpired = callback;
};

// El refresh token rota en cada uso (se revoca el viejo al emitir uno nuevo), así que si
// varios requests en simultáneo detectan un 401 y cada uno dispara su propio /auth/refresh,
// solo el primero tiene éxito: los demás usan un token ya revocado, fallan, y el backend
// termina borrando la cookie recién renovada. Por eso todas las llamadas concurrentes
// comparten la misma promesa (single-flight) en vez de disparar un refresh cada una.
let refrescandoPromise = null;

const refrescarToken = () => {
    if (refrescandoPromise) return refrescandoPromise;

    refrescandoPromise = (async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
                method: 'POST',
                credentials: 'include',
            });
            if (!response.ok) return false;
            const data = await response.json();
            accessToken = data.accessToken;
            return true;
        } catch {
            return false;
        } finally {
            refrescandoPromise = null;
        }
    })();

    return refrescandoPromise;
};

export const apiClient = async (path, options = {}) => {
    const doFetch = () =>
        fetch(`${API_BASE_URL}${path}`, {
            ...options,
            credentials: 'include',
            headers: {
                ...(options.body ? { 'Content-Type': 'application/json' } : {}),
                ...options.headers,
                ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
            },
        });

    let response = await doFetch();

    const esRutaAuth = path.startsWith('/auth/');
    if ((response.status === 401 || response.status === 403) && !esRutaAuth) {
        const renovado = await refrescarToken();
        if (renovado) {
            response = await doFetch();
        } else {
            onSessionExpired?.();
        }
    }

    return response;
};
