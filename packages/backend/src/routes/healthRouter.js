import { Router } from 'express';
import { healthCheck } from '../controllers/healthController.js';

export const healthRouter = Router();

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Verifica el estado de salud del servidor
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: El servidor está funcionando correctamente
 */
healthRouter.get('/', healthCheck);
