import { turnoService } from '../services/turnoService.js';
import { z } from 'zod';

export const reservarTurno = async (req, res, next) => {
  try {
    const { turnoId } = req.params;
    const result = await turnoService.reservarTurno(turnoId, req.user.pacienteId);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const cancelarTurnoPaciente = async (req, res, next) => {
  try {
    const { turnoId } = req.params;
    const { motivo } = req.body;
    const result = await turnoService.cancelarTurnoPorPaciente(turnoId, req.user.pacienteId, motivo);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const solicitarCambioFecha = async (req, res, next) => {
  return proponerCambioFecha(req, res, next);
};

export const proponerCambioFecha = async (req, res, next) => {
  try {
    const { turnoId } = req.params;
    const { nuevaFecha, motivo } = req.body;
    const result = await turnoService.generarPropuestaCambioFecha(
      turnoId,
      nuevaFecha,
      req.user,
      motivo
    );
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const confirmarCambioFecha = async (req, res, next) => {
  try {
    const { turnoId } = req.params;
    const result = await turnoService.confirmarCambioFecha(turnoId, req.user);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const rechazarCambioFecha = async (req, res, next) => {
  try {
    const { turnoId } = req.params;
    const { motivoRechazo } = req.body;
    const result = await turnoService.rechazarCambioFecha(turnoId, req.user, motivoRechazo);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const buscarTurnos = async (req, res, next) => {

  try {
    // El pacienteId se toma siempre del token, nunca del query string
    const filtros = busquedaSchema.parse({ ...req.query, pacienteId: req.user.pacienteId });
    const turnos = await turnoService.buscarTurnos(filtros);
    res.status(200).json(turnos);
  } catch (error) {
    console.error('ERROR EN BUSCAR TURNOS:', error);
    next(error);
  }
};
const mongoIdRegex = /^[0-9a-fA-F]{24}$/;
export const busquedaSchema = z.object({
  // IDs
  pacienteId: z.preprocess(
    (val) => (val === undefined ? "" : val),
    z.string().min(1, "El id del paciente es obligatorio").length(24, "El id del paciente debe tener exactamente 24 caracteres")
      .regex(mongoIdRegex, "El id del paciente tiene un formato inválido para MongoDB")
  ),
  medicoId: z.preprocess(
    (val) => (val === "" || val === undefined ? undefined : val),
    z.string().length(24, "El id del médico debe tener 24 caracteres").regex(mongoIdRegex, "Formato inválido").optional()
  ),

  especialidadId: z.preprocess(
    (val) => (val === "" || val === undefined ? undefined : val),
    z.string().length(24, "El id de especialidad debe tener 24 caracteres").regex(mongoIdRegex, "Formato inválido").optional()
  ),

  practicaId: z.preprocess(
    (val) => (val === "" || val === undefined ? undefined : val),
    z.string().length(24, "El id de práctica debe tener 24 caracteres").regex(mongoIdRegex, "Formato inválido").optional()
  ),

  sedeId: z.preprocess(
    (val) => (val === "" || val === undefined ? undefined : val),
    z.string().length(24, "El id de la sede debe tener 24 caracteres").regex(mongoIdRegex, "Formato inválido").optional()
  ),
  //Nombres
  medicoNombre: z.preprocess(
    (val) => (val === "" || val === undefined ? undefined : val),
    z.string().optional()
  ),
  especialidadNombre:z.preprocess(
    (val) => (val === "" || val === undefined ? undefined : val),
    z.string().optional()),
  practicaNombre:z.preprocess(
    (val) => (val === "" || val === undefined ? undefined : val),
    z.string().optional()), 
  sedeNombre:z.preprocess(
    (val) => (val === "" || val === undefined ? undefined : val),
    z.string().optional()),
  estado: z.enum(['DISPONIBLE', 'RESERVADO', 'CONFIRMADO', 'CANCELADO', 'REALIZADO'], {
    invalid_type_error: 'El estado debe ser DISPONIBLE, RESERVADO, CONFIRMADO, CANCELADO o REALIZADO'
  }).optional(),
  // Fechas
  fechaDesde: z.coerce.date({ invalid_type_error: 'La fechaDesde debe ser valida' }).optional(),
  fechaHasta: z.coerce.date({ invalid_type_error: 'La fechaHasta debe ser valida' }).optional(),

  // Paginación
  page: z.string({ invalid_type_error: 'La pagina debe ser un número válido' })
    .default('1')
    .refine(val => /^\d+$/.test(val), { message: 'La página debe ser un número entero válido sin letras ni decimales' })
    .transform(Number)
    .refine(val => val >= 1, { message: 'La pagina debe ser mayor a uno' }),

  limit: z.string({ invalid_type_error: 'El límite debe ser un número válido' })
    .default('10')
    .refine(val => /^\d+$/.test(val), { message: 'El límite debe ser un número entero válido sin letras ni decimales' })
    .transform(Number)
    .refine(val => val >= 1, { message: 'El limit debe ser mayor a uno' }),

  // Ordenamiento
  sortBy: z.enum(['fechaHora', 'costo'], {
    invalid_type_error: 'Solo se puede ordenar por fechaHora o por costo'
  }).optional().default('fechaHora'),

  sortOrder: z.enum(['asc', 'desc'], {
    invalid_type_error: 'El ordenamiento puede ser asc o desc'
  }).optional().default('asc')

}).refine((datos) => {
  if (datos.fechaDesde && datos.fechaHasta) {
    return datos.fechaHasta > datos.fechaDesde;
  }
  return true;
}, {
  message: "La 'fecha hasta' debe ser posterior a la 'fecha desde'",
  path: ["fechaHasta"]
});

export const verHistorialTurno = async (req, res, next) => {
  try {
    const { turnoId } = req.params;
    const result = await turnoService.verHistorialTurno(turnoId, req.user);
    res.status(200).json(result);
  }
  catch (error) {
    next(error);
  }
}

