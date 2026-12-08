import { apiClient } from './apiClient.js';

const MAP_DIAS = {
    'LUNES': 'Lunes',
    'MARTES': 'Martes',
    'MIERCOLES': 'Miércoles',
    'JUEVES': 'Jueves',
    'VIERNES': 'Viernes',
    'SABADO': 'Sábado',
    'DOMINGO': 'Domingo'
};


const MAP_NUM_A_DIA = {
    0: 'DOMINGO',
    1: 'LUNES',
    2: 'MARTES',
    3: 'MIERCOLES',
    4: 'JUEVES',
    5: 'VIERNES',
    6: 'SABADO',
};

export const disponibilidadService = {
    getDisponibilidad: async (medicoId) => {
        
        const response = await apiClient(`/medicos/${medicoId}/disponibilidad`);
        if (!response.ok) throw new Error('Error al obtener disponibilidad');
        const data = await response.json();
        
        return (data.dias || []).map(d => ({
            id: d._id,
            diaSemana: MAP_DIAS[d.diaSemana] || d.diaSemana,
            horaDesde: d.horaDesde,
            horaHasta: d.horaHasta,
            sede: d.sede.nombre
        }));
    },

    getAll: async () => {
        const medicosRes = await apiClient(`/medicos`);
        if (!medicosRes.ok) throw new Error('Error al obtener médicos');
        const medicos = await medicosRes.json();
        if (medicos.length === 0) return [];
        const medico = medicos[0];
        
        const response = await apiClient(`/medicos/${medico._id}/disponibilidad`);
        if (!response.ok) throw new Error('Error al obtener disponibilidad');
        const data = await response.json();
        
        return (data.dias || []).map(d => ({
            id: d._id,
            diaSemana: MAP_DIAS[d.diaSemana] || d.diaSemana,
            horaDesde: d.horaDesde,
            horaHasta: d.horaHasta
        }));
    },

    create: async (medicoId, payload) => {
        

        const dispoRes = await apiClient(`/medicos/${medicoId}/disponibilidad`);
        if (!dispoRes.ok) throw new Error('Error al obtener disponibilidad');
        const data = await dispoRes.json();
        const diasActuales = data.dias.map(d=>({...d, sede:d.sede._id})) || [];

        const slotsNuevos = payload.diasSemana.map(num => ({
            diaSemana: MAP_NUM_A_DIA[num],
            horaDesde: payload.horaInicio,
            horaHasta: payload.horaFin,
            sede: payload.sede
        }));
        const slotsMergeados = [...diasActuales, ...slotsNuevos];
        const method = diasActuales.length === 0 ? 'POST' : 'PUT';
        const response = await apiClient(`/medicos/${medicoId}/disponibilidad`, {
            method,
            body: JSON.stringify(slotsMergeados),
        });
        if (!response.ok) throw new Error('Error al guardar la disponibilidad');
        return response.json();
    },

    delete: async (medicoId, id) => {


        const dispoRes = await apiClient(`/medicos/${medicoId}/disponibilidad`);
        if (!dispoRes.ok) throw new Error('Error al obtener disponibilidad');
        const data = await dispoRes.json();
        const diasActuales = data.dias || [];

        const diasFiltrados = diasActuales.map(dia=>({...dia, sede:dia.sede._id})).filter(d =>
            (d._id || d).toString() !== id.toString()
        );
        const response = await apiClient(`/medicos/${medicoId}/disponibilidad`, {
            method: 'PUT',
            body: JSON.stringify(diasFiltrados),
        });
        if (!response.ok) throw new Error('Error al eliminar el horario');
        return response.json();
    },
};
