import express from "express";
import { healthRouter } from "./healthRouter.js";
import { especialidadRouter } from "./especialidadRouter.js";
import { practicaRouter } from "./practicaRouter.js";
import { turnoRouter } from "./turnoRouter.js";
import { medicoRouter } from "./medicoRouter.js";
import { pacienteRouter } from "./pacienteRouter.js";
import { notificacionRouter } from "./notificacionRouter.js";
import { authRouter } from "./authRouter.js";
import {sedeRouter} from "./sedeRouter.js"
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "../config/swagger.js";

const router = express.Router();

router.use("/health", healthRouter);
router.use("/auth", authRouter);
router.use("/especialidades", especialidadRouter);
router.use("/practicas", practicaRouter);
router.use("/turnos", turnoRouter);
router.use("/medicos", medicoRouter);
router.use("/pacientes", pacienteRouter);
// Las notificaciones pueden ser vistas por el usuario
// y las rutas que manejan el "leer" apuntan a /notificaciones
router.use("/usuarios", notificacionRouter);
router.use("/notificaciones", notificacionRouter);
router.use("/sedes",sedeRouter)
// Swagger UI
router.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

export default router;
