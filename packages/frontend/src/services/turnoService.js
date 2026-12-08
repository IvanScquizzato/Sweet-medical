
import { apiClient } from './apiClient.js';

export const getTurnos = (filtros) => {
    const params = new URLSearchParams();

    if (filtros.medicoNombre) params.append("medicoNombre", filtros.medicoNombre);
    if (filtros.especialidadNombre) params.append("especialidadNombre", filtros.especialidadNombre);
    if (filtros.practicaNombre) params.append("practicaNombre", filtros.practicaNombre);
    if (filtros.sedeNombre) params.append("sedeNombre", filtros.sedeNombre);
    if (filtros.sortBy) params.append("sortBy", filtros.sortBy);
    if (filtros.sortOrder) params.append("sortOrder", filtros.sortOrder);
    if (filtros.page) params.append("page", filtros.page);
    params.append("limit", filtros.limit || 9);
    if (filtros.fechaDesde) params.append("fechaDesde", filtros.fechaDesde);
    if (filtros.fechaHasta) params.append("fechaHasta", filtros.fechaHasta);
    
    return apiClient(`/turnos/buscar?${params.toString()}`)
        .then((respuesta) => respuesta.json())
        .catch(() => null);
};

export const getTurnosSlowly = () => new Promise((resolve) => {
    setTimeout(() => resolve(), 3000);
});

export const getHisorialEstadosTurno = (turnoId) => {
    return apiClient(`/turnos/${turnoId}/historial`)
        .then((response) => {
            if(!response.ok)throw new Error('Error al obtener el historial del turno');
            return response.json()
        })
};

export const reservarTurno = (turnoId) => {
    return apiClient(`/turnos/${turnoId}/reservar`, {
        method: 'POST',
    }).then((response) => {
        if (!response.ok) {
            return response.json().then((error) => {
                // En lugar de 'throw', retornamos la promesa explícitamente rechazada
                return Promise.reject({ 
                    message: error.message || 'Error al reservar el turno' 
                });
            });
        }
        return response.json();
    });
};

export const cancelarTurnoPaciente = (turnoId, motivo) => {
    return apiClient(`/turnos/${turnoId}/cancelar`, {
        method: 'DELETE',
        body: JSON.stringify({ motivo }),
    }).then((response) => {
        if (!response.ok) {
            return response.json().then((error) => {
                throw new Error(error.message || 'Error al cancelar el turno');
            });
        }
        return response.json();
    });
};

export const cancelarTurnoMedico = (medicoId, turnoId, motivo) => {
    return apiClient(`/medicos/${medicoId}/turnos/${turnoId}/cancelar`, {
        method: 'DELETE',
        body: JSON.stringify({ motivo }),
    }).then((response) => {
        if (!response.ok) {
            return response.json().then((error) => {
                throw new Error(error.message || 'Error al cancelar el turno');
            });
        }
        return response.json();
    });
};

export const proponerCambioFecha = (turnoId, nuevaFecha, motivo) => {
    return apiClient(`/turnos/${turnoId}/proponer-cambio-fecha`, {
        method: 'POST',
        body: JSON.stringify({ nuevaFecha, motivo }),
    }).then((response) => {
        if (!response.ok) {
            return response.json().then((error) => {
                throw new Error(error.message || 'Error al proponer el cambio de fecha');
            });
        }
        return response.json();
    });
};

export const confirmarCambioFecha = (turnoId) => {
    return apiClient(`/turnos/${turnoId}/confirmar-cambio-fecha`, {
        method: 'PUT',
    }).then((response) => {
        if (!response.ok) {
            return response.json().then((error) => {
                throw new Error(error.message || 'Error al confirmar el cambio de fecha');
            });
        }
        return response.json();
    });
};

export const rechazarCambioFecha = (turnoId, motivoRechazo) => {
    return apiClient(`/turnos/${turnoId}/rechazar-cambio-fecha`, {
        method: 'PUT',
        body: JSON.stringify({ motivoRechazo }),
    }).then((response) => {
        if (!response.ok) {
            return response.json().then((error) => {
                throw new Error(error.message || 'Error al rechazar el cambio de fecha');
            });
        }
        return response.json();
    });
};
export const getTurnosReservadosPaciente = (pacienteId) => {
    return apiClient(`/pacientes/${pacienteId}/turnos`)
        .then((response) => {
            if (!response.ok) throw new Error('Error al obtener los turnos');
            return response.json();
        });
};

export const getTurnosReservadosMedico = (medicoId) => {
    return apiClient(`/medicos/${medicoId}/turnos`)
        .then((response) => {
            if (!response.ok) throw new Error('Error al obtener los turnos');
            return response.json();
        });
};

export const realizarTurno = (medicoId, turnoId) => {
    return apiClient(`/medicos/${medicoId}/turnos/${turnoId}/realizar`, {
        method: 'PUT',
    }).then((response) => {
        if (!response.ok) {
            return response.json().then((error) => {
                throw new Error(error.message || 'Error al realizar el turno');
            });
        }
        return response.json();
    });
};

export const confirmarTurno = (medicoId, turnoId) => {
    return apiClient(`/medicos/${medicoId}/turnos/${turnoId}/confirmar`, {
        method: 'PUT',
    }).then((response) => {
        if (!response.ok) {
            return response.json().then((error) => {
                throw new Error(error.message || 'Error al confirmar el turno');
            });
        }
        return response.json();
    });
};
