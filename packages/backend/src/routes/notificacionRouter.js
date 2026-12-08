import {Router} from 'express'
import {
  getNoLeidas,
  getLeidas,
  marcarComoLeida,
  marcarComoNoLeida,
  eliminarNotificacion,
  eliminarTodasNotificaciones,
} from '../controllers/notificacionController.js'
import { authMiddleware } from '../middlewares/authMiddleware.js';



export const notificacionRouter = Router();

notificacionRouter.use(authMiddleware);

/**
 * @swagger
 * /notificaciones/no-leidas:
 *   get:
 *     summary: Obtener notificaciones no leídas
 *     description: Retorna todas las notificaciones no leídas para el usuario autenticado (se usa el userId genérico).
 *     tags: [Notificaciones]
 *     responses:
 *       200:
 *         description: Lista de notificaciones no leídas
 *       500:
 *         description: Error interno del servidor
 */
notificacionRouter.get('/no-leidas', getNoLeidas);

/**
 * @swagger
 * /notificaciones/leidas:
 *   get:
 *     summary: Obtener notificaciones leídas
 *     description: Retorna todas las notificaciones leídas para el usuario autenticado.
 *     tags: [Notificaciones]
 *     responses:
 *       200:
 *         description: Lista de notificaciones leídas
 *       500:
 *         description: Error interno del servidor
 */
notificacionRouter.get('/leidas', getLeidas);

/**
 * @swagger
 * /notificaciones/todas:
 *   delete:
 *     summary: Eliminar todas las notificaciones
 *     description: Elimina todas las notificaciones del usuario autenticado.
 *     tags: [Notificaciones]
 *     responses:
 *       200:
 *         description: Notificaciones eliminadas exitosamente
 *       500:
 *         description: Error interno del servidor
 */
notificacionRouter.delete('/todas', eliminarTodasNotificaciones);

/**
 * @swagger
 * /notificaciones/{notificacionId}/leer:
 *   patch:
 *     summary: Marcar notificación como leída
 *     description: Marca una notificación específica como leída.
 *     tags: [Notificaciones]
 *     parameters:
 *       - in: path
 *         name: notificacionId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Notificación marcada como leída
 *       500:
 *         description: Error interno del servidor
 */
notificacionRouter.patch('/:notificacionId/leer', marcarComoLeida);

/**
 * @swagger
 * /notificaciones/{notificacionId}/no-leer:
 *   patch:
 *     summary: Marcar notificación como no leída
 *     description: Marca una notificación específica como no leída.
 *     tags: [Notificaciones]
 *     parameters:
 *       - in: path
 *         name: notificacionId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Notificación marcada como no leída
 *       500:
 *         description: Error interno del servidor
 */
notificacionRouter.patch('/:notificacionId/no-leer', marcarComoNoLeida);

/**
 * @swagger
 * /notificaciones/{notificacionId}:
 *   delete:
 *     summary: Eliminar una notificación
 *     description: Elimina una notificación específica del usuario autenticado.
 *     tags: [Notificaciones]
 *     parameters:
 *       - in: path
 *         name: notificacionId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Notificación eliminada exitosamente
 *       404:
 *         description: Notificación no encontrada
 *       500:
 *         description: Error interno del servidor
 */
notificacionRouter.delete('/:notificacionId', eliminarNotificacion);
