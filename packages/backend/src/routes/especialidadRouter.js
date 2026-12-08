import { Router } from "express";
import {
  crear,
  getAll,
  getById,
  actualizar,
  eliminar,
  getFiltradosPorBusqueda
} from "../controllers/especialidadController.js";
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { requireMedico } from '../middlewares/requireRole.js';

export const especialidadRouter = Router();

/**
 * @swagger
 * /especialidades:
 *   post:
 *     summary: Crear una especialidad
 *     tags: [Especialidades]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nombre, duracionTurnoEnMins, costoConsulta]
 *             properties:
 *               nombre:
 *                 type: string
 *               duracionTurnoEnMins:
 *                 type: number
 *               costoConsulta:
 *                 type: number
 *     responses:
 *       201:
 *         description: Especialidad creada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Especialidad'
 *       409:
 *         description: Ya existe una especialidad con ese nombre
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
especialidadRouter.post("/",authMiddleware, requireMedico, crear);

/**
 * @swagger
 * /especialidades:
 *   get:
 *     summary: Listar todas las especialidades
 *     tags: [Especialidades]
 *     responses:
 *       200:
 *         description: Lista de especialidades
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Especialidad'
 *       500:
 *         description: Error del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
especialidadRouter.get("/",authMiddleware, getAll);

especialidadRouter.get("/filtradosPorBusqueda",authMiddleware, getFiltradosPorBusqueda)
/**
 * @swagger
 * /especialidades/{id}:
 *   get:
 *     summary: Obtener una especialidad por ID
 *     tags: [Especialidades]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Especialidad encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Especialidad'
 *       404:
 *         description: Especialidad no encontrada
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
especialidadRouter.get("/:id",authMiddleware, getById);

/**
 * @swagger
 * /especialidades/{id}:
 *   put:
 *     summary: Actualizar una especialidad (copy-on-write)
 *     description: Crea una nueva especialidad con los datos actualizados y la reemplaza en todos los médicos que la tenían. Si la versión anterior tiene turnos RESERVADOS o CONFIRMADOS, no se elimina y se devuelve `antiguaEliminada=false`. Si no, se elimina y se devuelve `antiguaEliminada=true`.
 *     tags: [Especialidades]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre:
 *                 type: string
 *               duracionTurnoEnMins:
 *                 type: number
 *               costoConsulta:
 *                 type: number
 *     responses:
 *       200:
 *         description: Especialidad actualizada exitosamente (la anterior puede o no haberse eliminado).
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 actualizada:
 *                   type: boolean
 *                 antiguaEliminada:
 *                   type: boolean
 *                   description: false si quedaron turnos RESERVADOS/CONFIRMADOS referenciando a la versión anterior
 *                 especialidad:
 *                   $ref: '#/components/schemas/Especialidad'
 *                 mensaje:
 *                   type: string
 *       404:
 *         description: Especialidad no encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: Ya existe otra especialidad con ese nombre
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
especialidadRouter.put("/:id",authMiddleware, requireMedico, actualizar);

/**
 * @swagger
 * /especialidades/{id}:
 *   delete:
 *     summary: Eliminar una especialidad
 *     description: Primero quita la especialidad de todos los médicos (regenerando sus turnos disponibles). Si después quedan turnos RESERVADOS o CONFIRMADOS apuntando a esta especialidad, no se borra la entidad y se devuelve `eliminada=false`. Cuando esos turnos se completen o cancelen se podrá volver a intentar.
 *     tags: [Especialidades]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Operación realizada (puede haber sido eliminación completa o parcial).
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 eliminada:
 *                   type: boolean
 *                   description: true si se borró la entidad, false si quedaron reservas activas
 *                 mensaje:
 *                   type: string
 *       404:
 *         description: Especialidad no encontrada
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
especialidadRouter.delete("/:id",authMiddleware, requireMedico, eliminar);
