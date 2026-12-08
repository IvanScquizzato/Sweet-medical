import { pacienteRepository } from '../repositories/PacienteRepository.js';
import { practicaRepository } from '../repositories/PracticaRepository.js';
import { especialidadRepository } from '../repositories/EspecialidadRepository.js';
import { planRepository } from '../repositories/PlanRepository.js';
import { NivelCobertura } from '../domain/enums/NivelCobertura.js';
import { NotFoundError } from '../errors/AppError.js';

export class CoberturaService {
  /**
   * Calcula si un servicio (especialidad o práctica) está cubierto por la obra social/plan del paciente,
   * y devuelve el monto a pagar junto con el nivel de cobertura mapeado al contrato de API.
   * 
   * @param {string} pacienteId 
   * @param {string} servicioId 
   * @param {string} tipoServicio ('especialidad' | 'practica')
   */
  async calcularCobertura(pacienteId, servicioId, tipoServicio) {
    // 1. Buscar paciente para ver su plan y obra social
    const paciente = await pacienteRepository.findById(pacienteId);
    if (!paciente) {
      throw new NotFoundError(`No existe paciente con el ID: ${pacienteId}`);
    }

    // 2. Buscar el plan asociado al paciente
    const plan = await planRepository.findById(paciente.plan);
    if (!plan) {
      throw new NotFoundError(`No se encontró el plan de salud asociado al paciente`);
    }

    let precioBase = 0;
    let coberturaNivel = NivelCobertura.SIN_COBERTURA;
    let porcentaje = 1.0; // por defecto no cubre nada (paga el 100%)

    // 3. Evaluar cobertura según tipo de servicio
    if (tipoServicio === 'especialidad') {
      const especialidad = await especialidadRepository.findById(servicioId);
      if (!especialidad) {
        throw new NotFoundError(`No existe la especialidad con el ID: ${servicioId}`);
      }
      precioBase = especialidad.costoConsulta || 0;
      
      const coberturaInfo = plan.obtenerCoberturaEspecialidad(especialidad);
      coberturaNivel = coberturaInfo.nivel;
      porcentaje = coberturaInfo.porcentaje;
    } else if (tipoServicio === 'practica') {
      const practica = await practicaRepository.findById(servicioId);
      if (!practica) {
        throw new NotFoundError(`No existe la práctica con el ID: ${servicioId}`);
      }
      precioBase = practica.costo || 0;

      const coberturaInfo = plan.obtenerCoberturaPractica(practica);
      coberturaNivel = coberturaInfo.nivel;
      porcentaje = coberturaInfo.porcentaje;
    } else {
      throw new Error(`Tipo de servicio no soportado: ${tipoServicio}`);
    }

    // 5. Calcular el monto a pagar por el paciente
    const montoAPagar = precioBase * porcentaje;

    return {
      estado: coberturaNivel,
      montoAPagar
    };
  }
}

export const coberturaService = new CoberturaService();
