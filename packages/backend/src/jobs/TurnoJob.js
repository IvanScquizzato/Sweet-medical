import { EstadoTurno } from "../domain/enums/EstadoTurno.js";
import { regenerarTurnosParaMedico } from "./turnoGeneratorJob.js";
import cron from "node-cron";

export async function generarTurnosDisponibles(medicoRepository) {
  console.log("[Batch] Iniciando generación de turnos disponibles...");
  const ahora = new Date();
  const medicos = await medicoRepository.find();

  let creados = 0;
  for (const medico of medicos) {
    creados += await regenerarTurnosParaMedico(medico._id);
  }

  console.log(`[Batch] Generación completada. Creados: ${creados}.`);
  return { creados };
}

export async function enviarNotificaciones(turnoRepository, notificacionService) {
  console.log("[Batch] Enviando recordatorios de turno del día siguiente...");

  const turnosMañana = await turnoRepository.findTurnosDeManiana();
  const estados = [EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO];
  const elegibles = turnosMañana.filter((t) => estados.includes(t.estado));

  let enviados = 0;
  for (const turno of elegibles) {
    try {
      await notificacionService.notificarRecordatorio(turno);
      enviados += 2;
    } catch (err) {
      console.error(`[Batch] Error enviando recordatorio para turno ${turno.id}:`, err.message);
    }
  }

  console.log(`[Batch] Recordatorios enviados: ${enviados}.`);
  return { enviados };
}

export function registrarJobs({ medicoRepository, turnoRepository, notificacionService }) {
  cron.schedule("0 2 * * *", async () => {
    try {
      await generarTurnosDisponibles(medicoRepository);
    } catch (err) {
      console.error("[Batch] Error en generarTurnosDisponibles:", err);
    }
  });

  cron.schedule("0 20 * * *", async () => {
    try {
      await enviarNotificaciones(turnoRepository, notificacionService);
    } catch (err) {
      console.error("[Batch] Error en enviarNotificaciones:", err);
    }
  });
}
