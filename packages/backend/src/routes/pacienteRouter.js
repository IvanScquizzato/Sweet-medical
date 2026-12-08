import { Router } from 'express';
import { getTurnosPaciente, getPaciente, getHistorialPaciente } from '../controllers/pacienteController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { requirePaciente } from '../middlewares/requireRole.js';
import { requireOwnPacienteId } from '../middlewares/requireOwnership.js';

export const pacienteRouter = Router();

/**
 * @swagger
 * /pacientes/:pacienteId/turnos:
 *   get:
 *     summary: Buscar todos los turnos del paciente
 *     description: Busca todos los turnos asociados a un PacienteId (Turnos con estado != DISPONIBLE) y aplica los filtros
 *     tags: [Turnos]
 *     parameters:
 *       - in: query
 *         name: pacienteId
 *         schema:
 *           type: string
 *       - in: query
 *         name: dni
 *         schema:
 *           type: string 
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
 *         name: estado
 *         schema:
 *           type: string
 *           enum: [RESERVADO, CANCELADO, REALIZADO, CONFIRMADO]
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
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: asc
 *     responses:
 *       200:
 *         description: Historial Filtrado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 turnos:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/HistorialPaciente'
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
pacienteRouter.get('/:pacienteId/turnos', authMiddleware, requirePaciente, requireOwnPacienteId('pacienteId'), getTurnosPaciente);

/**
 * @swagger
 * /pacientes/:pacienteId/historial:
 *   get:
 *     summary: Buscar turnos del historial de paciente
 *     description: Busca todos los turnos asociados a un PacienteId (Turnos con estado != DISPONIBLE) y aplica los filtros
 *     tags: [Turnos]
 *     parameters:
 *       - in: query
 *         name: pacienteId
 *         schema:
 *           type: string
 *       - in: query
 *         name: dni
 *         schema:
 *           type: string 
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
 *         name: estado
 *         schema:
 *           type: string
 *           enum: [RESERVADO, CANCELADO, REALIZADO, CONFIRMADO]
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
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: asc
 *     responses:
 *       200:
 *         description: Historial Filtrado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 turnos:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/HistorialPaciente'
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
pacienteRouter.get('/:pacienteId/historial', authMiddleware, requirePaciente, requireOwnPacienteId('pacienteId'), getHistorialPaciente );
/**
 * @swagger
 * /pacientes/{dni}:
 *   get:
 *     summary: Obtener información de un paciente por su DNI
 *     description: Retorna la información del paciente asociado al DNI proporcionado.
 *     tags: [Pacientes]
 *     parameters:
 *       - in: path
 *         name: dni
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Información del paciente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Paciente'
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

pacienteRouter.get('/:dni', authMiddleware, getPaciente);


