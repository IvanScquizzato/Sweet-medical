import { apiClient } from './apiClient.js';

const mapId = (item) => ({
    ...item,
    id: item._id
});

export const especialidadesService = {
    getAll: async () => {
        const response = await apiClient('/especialidades');
        if (!response.ok) throw new Error('Error al obtener especialidades');
        const data = await response.json();
        return data.map(mapId);
    },
    create: async (nuevaEspecialidad) => {
        const response = await apiClient('/especialidades', {
            method: 'POST',
            body: JSON.stringify(nuevaEspecialidad)
        });
        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.message || 'Error al crear especialidad');
        }
        const data = await response.json();
        return mapId(data);
    },
    update: async (id, datosActualizados) => {
        const response = await apiClient(`/especialidades/${id}`, {
            method: 'PUT',
            body: JSON.stringify(datosActualizados)
        });
        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.message || 'Error al actualizar especialidad');
        }
        const data = await response.json();
        return mapId(data.especialidad || data);
    },
    delete: async (id) => {
        const response = await apiClient(`/especialidades/${id}`, {
            method: 'DELETE'
        });
        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.message || 'Error al eliminar especialidad');
        }
        return await response.json();
    }
};
