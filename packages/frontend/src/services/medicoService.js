import { apiClient } from './apiClient.js';

export const getMedicos = async () => {
    const respuesta = await apiClient('/medicos');
    return await respuesta.json();
};

export const getServiciosMedico = async (medicoId) => {
    try {
        const respuesta = await apiClient(`/medicos/${medicoId}/servicios`);
        if (!respuesta.ok) return null;
        return await respuesta.json();
    }
    catch {
        return null;
    }
};

export const addServicio = async (medicoId, servicio) => {
    try {
        const respuesta = await apiClient(`/medicos/${medicoId}/servicios`, {
            method: 'POST',
            body: JSON.stringify({ id: servicio.id, tipo: servicio.tipo }),
        });
        if (!respuesta.ok) return null;
        return await respuesta.json();
    }
    catch {
        return null;
    }
};

export const getMedicosSearch = async (search, field, filtros, page) => {
    const params = new URLSearchParams();

    if (search) {
        params.append("search", search);
    }
    if (field) {
        params.append("field", field);
    }
    if (page) {
        params.append("page", page);
    }
    if (filtros?.especialidadNombre) {
        params.append("especialidadNombre", filtros.especialidadNombre);
    }
    if (filtros?.practicaNombre) {
        params.append("practicaNombre", filtros.practicaNombre);
    }
    try {
        const respuesta = await apiClient(`/medicos/filtradosPorBusqueda?${params.toString()}`);
        return await respuesta.json();
    }
    catch {
        return null;
    }
};
