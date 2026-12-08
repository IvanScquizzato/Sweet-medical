import { Router } from "express";
import {getAll, getFiltradosPorBusqueda} from "../controllers/sedeController.js"
import { authMiddleware } from '../middlewares/authMiddleware.js';

export const sedeRouter = Router();

/**
 * @swagger
 * /sedes:
 *   get:
 *     summary: Listar todas las sedes
 *     tags: [Sedes]
 *     responses:
 *       200:
 *         description: Lista de sedes
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Sede'
 *       500:
 *         description: Error del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
sedeRouter.get("/",authMiddleware, getAll);

sedeRouter.get("/filtradosPorBusqueda", authMiddleware, getFiltradosPorBusqueda)