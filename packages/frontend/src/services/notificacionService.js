import { apiClient } from './apiClient.js';

const mapNotificacion = (item) => ({
    ...item,
    id: item.id || item._id,
});

export const notificacionService = {
    getNoLeidas: async () => {
        const response = await apiClient('/notificaciones/no-leidas');
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.error || 'Error al obtener notificaciones no leídas');
        }
        const data = await response.json();
        return (data.notificaciones || []).map(mapNotificacion);
    },

    getLeidas: async () => {
        const response = await apiClient('/notificaciones/leidas');
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.error || 'Error al obtener notificaciones leídas');
        }
        const data = await response.json();
        return (data.notificaciones || []).map(mapNotificacion);
    },

    marcarComoLeida: async (notificacionId) => {
        const response = await apiClient(`/notificaciones/${notificacionId}/leer`, {
            method: 'PATCH',
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.error || 'Error al marcar notificación como leída');
        }
        const data = await response.json();
        return mapNotificacion(data);
    },

    marcarComoNoLeida: async (notificacionId) => {
        const response = await apiClient(`/notificaciones/${notificacionId}/no-leer`, {
            method: 'PATCH',
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.error || 'Error al marcar notificación como no leída');
        }
        const data = await response.json();
        return mapNotificacion(data);
    },

    eliminar: async (notificacionId) => {
        const response = await apiClient(`/notificaciones/${notificacionId}`, {
            method: 'DELETE',
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.error || 'Error al eliminar la notificación');
        }
        return response.json();
    },

    eliminarTodas: async () => {
        const response = await apiClient('/notificaciones/todas', {
            method: 'DELETE',
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.error || 'Error al eliminar las notificaciones');
        }
        return response.json();
    },
};
