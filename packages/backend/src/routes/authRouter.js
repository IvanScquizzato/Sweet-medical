import { Router } from 'express';
import { login, refresh, logout, me } from '../controllers/authController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validate.js';
import { loginSchema } from './validators.js';

export const authRouter = Router();

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Iniciar sesión
 *     description: Valida credenciales y retorna un access token (15 min). El refresh token (30 días) se envía en una cookie HttpOnly.
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nombreUsuario, password]
 *             properties:
 *               nombreUsuario:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login exitoso. Retorna accessToken y datos del usuario.
 *       401:
 *         description: Credenciales inválidas
 */
authRouter.post('/login', validate(loginSchema), login);

/**
 * @swagger
 * /auth/refresh:
 *   post:
 *     summary: Renovar access token
 *     description: Usa la cookie HttpOnly de refresh token para emitir un nuevo access token. Rota el refresh token.
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Nuevo accessToken y datos del usuario
 *       401:
 *         description: Refresh token inválido o expirado
 */
authRouter.post('/refresh', refresh);

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: Cerrar sesión
 *     description: Revoca el refresh token y limpia la cookie.
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Sesión cerrada
 */
authRouter.post('/logout', logout);

/**
 * @swagger
 * /auth/me:
 *   get:
 *     summary: Obtener el usuario autenticado
 *     description: Retorna el payload del access token (usuario, rol, medicoId/pacienteId).
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Datos del usuario autenticado
 *       401:
 *         description: Token no proporcionado
 */
authRouter.get('/me', authMiddleware, me);
