import { Router } from "express";
import {
  crear,
  getAll,
  getById,
  actualizar,
  eliminar,
  getFiltradosPorBusqueda
} from "../controllers/practicaController.js";
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { requireMedico } from '../middlewares/requireRole.js';

export const practicaRouter = Router();

/**
 * @swagger
 * /practicas:
 *   post:
 *     summary: Crear una práctica
 *     tags: [Prácticas]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [codigo, nombre, duracionTurnoEnMins, costo]
 *             properties:
 *               codigo:
 *                 type: string
 *               nombre:
 *                 type: string
 *               duracionTurnoEnMins:
 *                 type: number
 *               costo:
 *                 type: number
 *     responses:
 *       201:
 *         description: Práctica creada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Practica'
 *       409:
 *         description: Ya existe una práctica con ese nombre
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
practicaRouter.post("/", authMiddleware, requireMedico, crear);

/**
 * @swagger
 * /practicas:
 *   get:
 *     summary: Listar todas las prácticas
 *     tags: [Prácticas]
 *     responses:
 *       200:
 *         description: Lista de prácticas
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Practica'
 *       500:
 *         description: Error del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
practicaRouter.get("/", authMiddleware, getAll);

practicaRouter.get("/filtradosPorBusqueda",authMiddleware, getFiltradosPorBusqueda)
/**
 * @swagger
 * /practicas/{id}:
 *   get:
 *     summary: Obtener una práctica por ID
 *     tags: [Prácticas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Práctica encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Practica'
 *       404:
 *         description: Práctica no encontrada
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
practicaRouter.get("/:id",authMiddleware, getById);


/**
 * @swagger
 * /practicas/{id}:
 *   put:
 *     summary: Actualizar una práctica (copy-on-write)
 *     description: Crea una nueva práctica con los datos actualizados y la reemplaza en todos los médicos que la tenían. Si la versión anterior tiene turnos RESERVADOS o CONFIRMADOS, no se elimina y se devuelve `antiguaEliminada=false`. Si no, se elimina y se devuelve `antiguaEliminada=true`.
 *     tags: [Prácticas]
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
 *               codigo:
 *                 type: string
 *               nombre:
 *                 type: string
 *               duracionTurnoEnMins:
 *                 type: number
 *               costo:
 *                 type: number
 *     responses:
 *       200:
 *         description: Práctica actualizada exitosamente (la anterior puede o no haberse eliminado).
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
 *                 practica:
 *                   $ref: '#/components/schemas/Practica'
 *                 mensaje:
 *                   type: string
 *       404:
 *         description: Práctica no encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: Ya existe otra práctica con ese nombre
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
practicaRouter.put("/:id", authMiddleware, requireMedico,actualizar);

/**
 * @swagger
 * /practicas/{id}:
 *   delete:
 *     summary: Eliminar una práctica
 *     description: Primero quita la práctica de todos los médicos (regenerando sus turnos disponibles). Si después quedan turnos RESERVADOS o CONFIRMADOS apuntando a esta práctica, no se borra la entidad y se devuelve `eliminada=false`. Cuando esos turnos se completen o cancelen se podrá volver a intentar.
 *     tags: [Prácticas]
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
 *         description: Práctica no encontrada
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
practicaRouter.delete("/:id",authMiddleware, requireMedico, eliminar);
