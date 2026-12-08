import { Router } from 'express';
import {
  reservarTurno,
  cancelarTurnoPaciente,
  proponerCambioFecha,
  confirmarCambioFecha,
  rechazarCambioFecha,
  buscarTurnos,
  verHistorialTurno
} from '../controllers/turnoController.js';
import { validate } from '../middlewares/validate.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { requirePaciente } from '../middlewares/requireRole.js';
import {
  cancelacionPacienteSchema,
  cambioFechaSchema,
  rechazarPropuestaSchema,
} from './validators.js';


export const turnoRouter = Router();

/**
 * @swagger
 * /turnos/buscar:
 *   get:
 *     summary: Buscar turnos disponibles
 *     description: Busca turnos en estado DISPONIBLE. Calcula cobertura y monto a pagar según obra social y plan del paciente.
 *     tags: [Turnos]
 *     parameters:
 *       - in: query
 *         name: medicoId
 *         schema:
 *           type: string
 *       - in: query
 *         name: especialidadId
 *         schema:
 *           type: string
 *       - in: query
 *         name: practicaId
 *         schema:
 *           type: string
 *       - in: query
 *         name: sedeId
 *         schema:
 *           type: string
 *       - in: query
 *         name: fechaDesde
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: fechaHasta
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: pacienteId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [costo, fechaHora]
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: asc
 *     responses:
 *       200:
 *         description: Resultados de la búsqueda
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 turnos:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/ResultadoBusquedaTurno'
 *                 total:
 *                   type: integer
 *                 page:
 *                   type: integer
 *                 limit:
 *                   type: integer
 *       400:
 *         description: Parámetros inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Error del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
turnoRouter.get('/buscar', authMiddleware, requirePaciente, buscarTurnos);

/**
 * @swagger
 * /turnos/{turnoId}/reservar:
 *   post:
 *     summary: Reservar un turno disponible
 *     description: Valida que el turno esté DISPONIBLE. Notifica al médico.
 *     tags: [Turnos]
 *     parameters:
 *       - in: path
 *         name: turnoId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Turno reservado exitosamente. Los demás turnos disponibles que se solapen en el mismo horario se eliminan automáticamente. El paciente se toma del token JWT.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 estado:
 *                   type: string
 *                   example: RESERVADO
 *                 paciente:
 *                   type: string
 *       400:
 *         description: El turno no está en estado DISPONIBLE
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Turno no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Error del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
turnoRouter.post('/:turnoId/reservar', authMiddleware, requirePaciente, reservarTurno);

/**
 * @swagger
 * /turnos/{turnoId}/cancelar:
 *   delete:
 *     summary: Cancelar un turno reservado
 *     description: Solo el paciente dueño del turno puede cancelarlo. Requiere al menos 1 hora de anticipación. Notifica al médico.
 *     tags: [Turnos]
 *     parameters:
 *       - in: path
 *         name: turnoId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [motivo]
 *             properties:
 *               motivo:
 *                 type: string
 *     responses:
 *       200:
 *         description: Turno cancelado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       400:
 *         description: Falta anticipación mínima, turno no está en estado cancelable, o el paciente no es el titular del turno
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Turno no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Error del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
turnoRouter.delete('/:turnoId/cancelar', authMiddleware, requirePaciente, validate(cancelacionPacienteSchema), cancelarTurnoPaciente);

/**
 * @swagger
 * /turnos/{turnoId}/proponer-cambio-fecha:
 *   post:
 *     summary: Proponer cambio de fecha (paciente o médico)
 *     description: Registra una propuesta pendiente de confirmación por la contraparte
 *     tags: [Turnos]
 *     parameters:
 *       - in: path
 *         name: turnoId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nuevaFecha, motivo]
 *             properties:
 *               nuevaFecha:
 *                 type: string
 *                 format: date-time
 *               motivo:
 *                 type: string
 *     responses:
 *       200:
 *         description: Propuesta registrada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       400:
 *         description: Datos inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Turno no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Error del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
turnoRouter.post('/:turnoId/proponer-cambio-fecha', authMiddleware, validate(cambioFechaSchema), proponerCambioFecha);

/**
 * @swagger
 * /turnos/{turnoId}/confirmar-cambio-fecha:
 *   put:
 *     summary: Confirmar cambio de fecha de un turno
 *     description: Cambio de fecha confirmado
 *     tags: [Turnos]
 *     parameters:
 *       - in: path
 *         name: turnoId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Cambio de fecha confirmado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Turno'
 *       400:
 *         description: Datos inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Error del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
turnoRouter.put('/:turnoId/confirmar-cambio-fecha', authMiddleware, confirmarCambioFecha);

/**
 * @swagger
 * /turnos/{turnoId}/rechazar-cambio-fecha:
 *   put:
 *     summary: Rechazar la propuesta de cambio de fecha
 *     description: Rechaza una propuesta pendiente y notifica a la contraparte.
 *     tags: [Turnos]
 *     parameters:
 *       - in: path
 *         name: turnoId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [motivoRechazo]
 *             properties:
 *               motivoRechazo:
 *                 type: string
 *     responses:
 *       200:
 *         description: Propuesta rechazada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       400:
 *         description: Datos inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Error del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
turnoRouter.put('/:turnoId/rechazar-cambio-fecha', authMiddleware, validate(rechazarPropuestaSchema), rechazarCambioFecha);

/**
 * @swagger
 * /turnos/{turnoId}/historial:
 *   get:
 *     summary: Obtener historial de estados de un turno
 *     description: Retorna el historial de estados de un turno en particular.
 *     tags: [Turnos]
 *     parameters:
 *       - in: path
 *         name: turnoId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Historial de estados del turno
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   estado:
 *                     type: string
 *                   fechaHoraIngreso:
 *                     type: string
 *                     format: date-time
 *                   usuario:
 *                     type: string
 *                   motivo:
 *                     type: string
 *       404:
 *         description: Turno no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Error del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
turnoRouter.get('/:turnoId/historial', authMiddleware, verHistorialTurno);
