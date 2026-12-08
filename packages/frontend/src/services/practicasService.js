import { apiClient } from './apiClient.js';

const mapId = (item) => ({
    ...item,
    id: item._id
});

export const practicasService = {
    getAll: async () => {
        const response = await apiClient('/practicas');
        if (!response.ok) throw new Error('Error al obtener prácticas');
        const data = await response.json();
        return data.map(mapId);
    },
    create: async (nuevaPractica) => {
        const response = await apiClient('/practicas', {
            method: 'POST',
            body: JSON.stringify(nuevaPractica)
        });
        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.message || 'Error al crear práctica');
        }
        const data = await response.json();
        return mapId(data);
    },
    update: async (id, datosActualizados) => {
        const response = await apiClient(`/practicas/${id}`, {
            method: 'PUT',
            body: JSON.stringify(datosActualizados)
        });
        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.message || 'Error al actualizar práctica');
        }
        const data = await response.json();
        return mapId(data.practica || data);
    },
    delete: async (id) => {
        const response = await apiClient(`/practicas/${id}`, {
            method: 'DELETE'
        });
        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.message || 'Error al eliminar práctica');
        }
        return await response.json();
    }
};
