import { medicoService } from '../services/medicoService.js';
import { turnoService } from '../services/turnoService.js';
import { pacienteService } from '../services/pacienteService.js';
import { historialSchema } from '../routes/validators.js'; 

export const getAllMedicos = async (req, res, next) => {
  try {
    const medicos = await medicoService.getAll();
    res.status(200).json(medicos);
  } catch (error) {
    next(error);
  }
};

export const defineDisponibilidad = async (req, res, next) => {
  try {
    const { medicoId } = req.params;
    const result = await medicoService.defineDisponibilidad(medicoId, req.body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

export const updateDisponibilidad = async (req, res, next) => {
  try {
    const { medicoId } = req.params;
    const result = await medicoService.updateDisponibilidad(medicoId, req.body);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const getDisponibilidad = async (req, res, next) => {
  try {
    const { medicoId } = req.params;
    const result = await medicoService.getDisponibilidad(medicoId, req.query);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const addServicio = async (req, res, next) => {
  try {
    const { medicoId } = req.params;
    const result = await medicoService.addServicio(medicoId, req.body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

export const updateServicio = async (req, res, next) => {
  try {
    const { medicoId, servicioId } = req.params;
    const result = await medicoService.updateServicio(medicoId, servicioId, req.body);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const removeServicio = async (req, res, next) => {
  try {
    const { medicoId, servicioId } = req.params;
    await medicoService.removeServicio(medicoId, servicioId);
    res.status(200).json({ message: 'Servicio eliminado correctamente' });
  } catch (error) {
    next(error);
  }
};

export const cancelarTurno = async (req, res, next) => {
  try {
    const { medicoId, turnoId } = req.params;
    const result = await turnoService.cancelarTurnoPorMedico(medicoId, turnoId, req.body.motivo);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const getTurnosPaciente = async (req, res, next) => {

  try {
    const filtros = historialSchema.parse({...req.params, ...req.query });
    const turnos = await pacienteService.getTurnosPaciente(filtros);
    res.status(200).json(turnos);
  } catch (error) {
    console.error('ERROR EN MEDICO BUSCAR HISTORIAL:', error);
    next(error);
  }
};

export const realizarTurno = async (req, res, next) => {
  try {
    const { medicoId, turnoId } = req.params;
    const result = await turnoService.realizarTurno(medicoId, turnoId);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const confirmarTurno = async (req, res, next) => {
  try {
    const { medicoId, turnoId } = req.params;
    const result = await turnoService.confirmarTurnoPorMedico(medicoId, turnoId);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const getFiltradosPorBusqueda = async(req,res, next) =>{
  try {
    const filtros = req.query;
    const result = await medicoService.getFiltradosPorBusqueda(filtros);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export const getServiciosDeMedico = async(req, res, next) => {
  try {
    const { medicoId } = req.params;
    const result = await medicoService.getServiciosDeMedico(medicoId);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export const getTurnosMedico = async (req, res, next) => {
  try {
    const { medicoId } = req.params;
    const result = await turnoService.getTurnosMedicoPopulated(medicoId);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};