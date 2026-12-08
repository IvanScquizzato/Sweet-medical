import { pacienteService } from '../services/pacienteService.js';
import { turnoService } from '../services/turnoService.js';
import { z } from 'zod';
import { ForbiddenError } from '../errors/AppError.js';
import { historialSchema } from '../routes/validators.js';

export const getTurnosPaciente = async (req, res, next) => {
  try {
    const { pacienteId } = req.params;
    const result = await turnoService.getTurnosPacientePopulated(pacienteId);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const getPaciente = async (req, res, next) => {
    try {
      
      const { dni } = req.params;
      const paciente = await pacienteService.getPaciente(dni);

      if (req.user.rol === 'PACIENTE' && paciente && paciente._id.toString() !== req.user.pacienteId) {
        throw new ForbiddenError('No puede consultar datos de otro paciente');
      }

      res.status(200).json(paciente);
    } catch (error) {
      next(error);
    }
  };

export const getHistorialPaciente = async (req, res, next) => {

  try {
    const filtros = historialSchema.parse({...req.params, ...req.query });
    const turnos = await pacienteService.getTurnosPaciente(filtros);
    res.status(200).json(turnos);
  } catch (error) {
    console.error('ERROR EN BUSCAR PACIENTE HISTORIAL:', error);
    next(error);
  }
};
