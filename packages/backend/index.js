import "dotenv/config";
import { connectDB } from "./src/config/db.js";
import app from "./src/app.js";
import { registrarJobs } from './src/jobs/TurnoJob.js';
import { medicoRepository } from './src/repositories/MedicoRepository.js';
import { turnoRepository } from './src/repositories/TurnoRepository.js';
import { notificacionService } from './src/services/notificacionService.js';

// Conectar a la base de datos
connectDB();

const PORT = process.env.PORT || process.env.SERVER_PORT || 8000;
app.listen(PORT, () => {
  console.log(`Backend escuchando en puerto ${PORT}`);
});

// Registrar los Cron Jobs con sus dependencias reales
registrarJobs({ medicoRepository, turnoRepository, notificacionService });
