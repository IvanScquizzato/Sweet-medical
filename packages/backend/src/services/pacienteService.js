import {turnoRepository } from '../repositories/index.js';
import {EstadoTurno} from "../domain/enums/EstadoTurno.js";
import {pacienteRepository} from "../repositories/PacienteRepository.js";
import { NotFoundError, ConflictError, BadRequestError } from '../errors/AppError.js';

export class PacienteService {
    /**
     * Historial de turnos del paciente
     * @param {string} pacienteId
     */
    
    async getTurnosPaciente(filtrosParam) {
        const projection = {
          medico: 1,
          fechaHora: 1,
          fechaHoraFin: 1,
          sede: 1,
          estado: 1,
          especialidades: 1,
          especialidad: 1,
          practica: 1,
          historialEstados: 1,
        }
    
        const turnosFiltrados = await turnoRepository.findByFiltros(filtrosParam, projection, undefined, undefined)
    
        const result = {
          turnos: [],
          total: turnosFiltrados.total,
          page: turnosFiltrados.page,
          limit: turnosFiltrados.limit
        }
    
        for (const turno of turnosFiltrados.items) {
          result.turnos.push(this.dtoHistorialPac(turno))
        }
        
        return result
      }

    async getPaciente(dni){
        const paciente = await pacienteRepository.findByDni(dni);
        return paciente;
    }

    obtenerMotivoCancelacion(historialEstados) {
        if (!historialEstados?.length) return null;
        const cancelacion = [...historialEstados].reverse().find((h) => h.estado === EstadoTurno.CANCELADO);
        return cancelacion?.motivo || null;
    }

    dtoHistorialPac(turno){
        const practica = turno.practica
        const especialidad = turno.especialidad
        const motivo = turno.estado === EstadoTurno.CANCELADO
            ? this.obtenerMotivoCancelacion(turno.historialEstados)
            : null;

        return {
            turnoId: turno._id.toString(),
              medico: {
                id: turno.medico._id.toString(),
                nombre: turno.medico.nombre,
                especialidades: turno.medico.especialidades ? turno.medico.especialidades.map(id => id.toString()) : []
              },
              especialidad: especialidad ? {
                id: especialidad ? especialidad._id.toString() : null,
                nombre: especialidad.nombre,
                duracionTurnoEnMins: especialidad.duracionTurnoEnMins,
              } : null,
              practica: practica ? {
                id: practica ? practica._id.toString() : null,
                codigo: practica.codigo,
                nombre: practica.nombre,
                duracionTurnoEnMins: practica.duracionTurnoEnMins,
              } : null,
              sede: turno.sede ? {
                id:turno.sede._id.toString(),
                nombre: turno.sede.nombre,
                direccion: turno.sede.direccion
              } : null,
              fecha: turno.fechaHora,
              estado: turno.estado,
              ...(motivo ? { motivo } : {}),
            }
    }
}
export const pacienteService = new PacienteService();
