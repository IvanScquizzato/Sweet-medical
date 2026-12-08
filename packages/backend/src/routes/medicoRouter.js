import { Router } from 'express';
import { 
  getAllMedicos,
  defineDisponibilidad, 
  updateDisponibilidad, 
  getDisponibilidad,
  addServicio,
  updateServicio,
  removeServicio,
  cancelarTurno,
  getTurnosPaciente,
  realizarTurno,
  confirmarTurno,
  getFiltradosPorBusqueda,
  getServiciosDeMedico,
  getTurnosMedico
} from '../controllers/medicoController.js';

import { validate } from '../middlewares/validate.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { requireMedico } from '../middlewares/requireRole.js';
import { requireOwnMedicoId } from '../middlewares/requireOwnership.js';
import {
  disponibilidadSchema,
  servicioSchema,
  cancelacionMedicoSchema,
} from './validators.js';

export const medicoRouter = Router();

// Cadena de protección para operaciones del propio médico
const soloElMedico = [authMiddleware, requireMedico, requireOwnMedicoId('medicoId')];

medicoRouter.get('/', authMiddleware ,getAllMedicos);

// Disponibilidad
/**
 * @swagger
 * /medicos/{medicoId}/disponibilidad:
 *   post:
 *     summary: Definir disponibilidad inicial del médico
 *     description: Crea la disponibilidad por primera vez. Si el médico ya tiene una disponibilidad definida, devuelve 409 — en ese caso usar PUT para modificarla. Dispara una regeneración de turnos en background (elimina los DISPONIBLES futuros y crea los nuevos según la disponibilidad, sin tocar RESERVADOS o CONFIRMADOS).
 *     tags: [Médicos]
 *     parameters:
 *       - in: path
 *         name: medicoId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: array
 *             items:
 *               type: object
 *               required: [diaSemana, horaDesde, horaHasta, sede]
 *               properties:
 *                 diaSemana:
 *                   type: string
 *                   enum: [LUNES, MARTES, MIERCOLES, JUEVES, VIERNES, SABADO, DOMINGO]
 *                 horaDesde:
 *                   type: string
 *                   example: "09:00"
 *                 horaHasta:
 *                   type: string
 *                   example: "17:00"
 *                 sede:
 *                   type: string
 *                   description: ID de la sede
 *     responses:
 *       201:
 *         description: Disponibilidad creada exitosamente. Regenera turnos disponibles en background.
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
 *         description: Médico no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: El médico ya tiene una disponibilidad definida. Usar PUT para modificarla.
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
medicoRouter.post('/:medicoId/disponibilidad', ...soloElMedico, validate(disponibilidadSchema), defineDisponibilidad);

/**
 * @swagger
 * /medicos/{medicoId}/disponibilidad:
 *   put:
 *     summary: Actualizar disponibilidad del médico
 *     description: Reemplaza la disponibilidad del médico y dispara una regeneración de turnos en background. La regeneración elimina los turnos DISPONIBLES futuros y crea los nuevos según la nueva disponibilidad, sin tocar turnos pasados ni RESERVADOS/CONFIRMADOS.
 *     tags: [Médicos]
 *     parameters:
 *       - in: path
 *         name: medicoId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: array
 *             items:
 *               type: object
 *               required: [diaSemana, horaDesde, horaHasta, sede]
 *               properties:
 *                 diaSemana:
 *                   type: string
 *                   enum: [LUNES, MARTES, MIERCOLES, JUEVES, VIERNES, SABADO, DOMINGO]
 *                 horaDesde:
 *                   type: string
 *                   example: "09:00"
 *                 horaHasta:
 *                   type: string
 *                   example: "17:00"
 *                 sede:
 *                   type: string
 *                   description: ID de la sede
 *     responses:
 *       200:
 *         description: Disponibilidad actualizada exitosamente. Regenera turnos disponibles en background.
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
medicoRouter.put('/:medicoId/disponibilidad', ...soloElMedico, validate(disponibilidadSchema), updateDisponibilidad);

/**
 * @swagger
 * /medicos/{medicoId}/disponibilidad:
 *   get:
 *     summary: Obtener la disponibilidad horaria configurada del médico
 *     tags: [Médicos]
 *     parameters:
 *       - in: path
 *         name: medicoId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Disponibilidad horaria del médico
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 dias:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       diaSemana:
 *                         type: string
 *                         enum: [LUNES, MARTES, MIERCOLES, JUEVES, VIERNES, SABADO, DOMINGO]
 *                       horaDesde:
 *                         type: string
 *                         example: "09:00"
 *                       horaHasta:
 *                         type: string
 *                         example: "17:00"
 *                       sede:
 *                         type: string
 *                         description: ID de la sede
 *       404:
 *         description: Médico no encontrado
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
medicoRouter.get('/:medicoId/disponibilidad',...soloElMedico, getDisponibilidad);

medicoRouter.get('/filtradosPorBusqueda', authMiddleware,getFiltradosPorBusqueda)

medicoRouter.get('/:medicoId/servicios', ...soloElMedico,getServiciosDeMedico);
// Servicios
/**
 * @swagger
 * /medicos/{medicoId}/servicios:
 *   post:
 *     summary: Crear un nuevo servicio para el médico
 *     tags: [Médicos]
 *     parameters:
 *       - in: path
 *         name: medicoId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [id, tipo]
 *             properties:
 *               id:
 *                 type: string
 *                 description: ID de la especialidad o práctica existente a asociar al médico
 *               tipo:
 *                 type: string
 *                 enum: [ESPECIALIDAD, PRACTICA]
 *     responses:
 *       201:
 *         description: Servicio asociado al médico exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 tipo:
 *                   type: string
 *                   enum: [ESPECIALIDAD, PRACTICA]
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
medicoRouter.post('/:medicoId/servicios', ...soloElMedico, validate(servicioSchema), addServicio);

/**
 * @swagger
 * /medicos/{medicoId}/servicios/{servicioId}:
 *   put:
 *     summary: Actualizar un servicio existente del médico
 *     tags: [Médicos]
 *     parameters:
 *       - in: path
 *         name: medicoId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: servicioId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [id, tipo]
 *             properties:
 *               id:
 *                 type: string
 *                 description: ID de la nueva especialidad o práctica que reemplaza a la actual
 *               tipo:
 *                 type: string
 *                 enum: [ESPECIALIDAD, PRACTICA]
 *     responses:
 *       200:
 *         description: Servicio actualizado exitosamente. Regenera turnos en background.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 tipo:
 *                   type: string
 *                   enum: [ESPECIALIDAD, PRACTICA]
 *       400:
 *         description: Datos inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Servicio no encontrado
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
medicoRouter.put('/:medicoId/servicios/:servicioId', ...soloElMedico, validate(servicioSchema), updateServicio);

/**
 * @swagger
 * /medicos/{medicoId}/servicios/{servicioId}:
 *   delete:
 *     summary: Eliminar un servicio del médico
 *     tags: [Médicos]
 *     parameters:
 *       - in: path
 *         name: medicoId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: servicioId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Servicio eliminado exitosamente. Regenera turnos en background.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       404:
 *         description: Médico no encontrado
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
medicoRouter.delete('/:medicoId/servicios/:servicioId', ...soloElMedico, removeServicio);

// Turnos - Médicos
/**
 * @swagger
 * /medicos/{medicoId}/turnos/{turnoId}/cancelar:
 *   delete:
 *     summary: Cancelar un turno por el médico
 *     description: Requiere al menos 1 hora de anticipación. Notifica al paciente.
 *     tags: [Médicos]
 *     parameters:
 *       - in: path
 *         name: medicoId
 *         required: true
 *         schema:
 *           type: string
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
 *         description: Falta anticipación mínima, turno en estado no cancelable, o pertenece a otro médico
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
medicoRouter.delete('/:medicoId/turnos/:turnoId/cancelar', ...soloElMedico, validate(cancelacionMedicoSchema), cancelarTurno);

/**
 * @swagger
 * /medicos/{medicoId}/pacientes/{pacienteId}/turnos:

 */
medicoRouter.get('/:medicoId/pacientes/:pacienteId/turnos', ...soloElMedico, getTurnosPaciente);

/**
 * @swagger
 * /medicos/{medicoId}/turnos/{turnoId}/realizar:
 *   put:
 *     summary: Marcar un turno como REALIZADO
 *     tags: [Médicos]
 *     parameters:
 *       - in: path
 *         name: medicoId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: turnoId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Turno marcado como REALIZADO
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 turno:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     estado:
 *                       type: string
 *                       example: REALIZADO
 *       400:
 *         description: El turno no está en estado RESERVADO, pertenece a otro médico, o no tiene paciente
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
medicoRouter.put('/:medicoId/turnos/:turnoId/realizar', ...soloElMedico, realizarTurno);

/**
 * @swagger
 * /medicos/{medicoId}/turnos/{turnoId}/confirmar:
 *   put:
 *     summary: Marcar un turno como CONFIRMADO
 *     tags: [Médicos]
 *     parameters:
 *       - in: path
 *         name: medicoId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: turnoId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Turno marcado como CONFIRMADO
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 turno:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     estado:
 *                       type: string
 *                       example: CONFIRMADO
 *       400:
 *         description: El turno no está en estado RESERVADO, pertenece a otro médico, o no tiene paciente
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
medicoRouter.put('/:medicoId/turnos/:turnoId/confirmar', ...soloElMedico, confirmarTurno);

medicoRouter.get('/:medicoId/turnos', ...soloElMedico, getTurnosMedico);
