import { turnoRepository } from "../repositories/TurnoRepository.js";
import { medicoRepository } from "../repositories/MedicoRepository.js";
import { Agenda } from "../domain/turnosyAgenda/Agenda.js";
import { EstadoTurno } from "../domain/enums/EstadoTurno.js";

const agenda = new Agenda();

function seSolapa(slot, ocupado) {
  return slot.fechaHora < ocupado.fechaHoraFin && slot.fechaHoraFin > ocupado.fechaHora;
}

export async function regenerarTurnosParaMedico(medicoId) {
  const medico = await medicoRepository.findServiciosByMedicoId(medicoId);
 const borrados = await turnoRepository.deleteFuturosDisponiblesByMedico(medico._id);
  
  const ocupados = await turnoRepository.find({
    medico: medico._id,
    estado: { $in: [EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO] },
    fechaHora: { $gte: new Date() },
  });

  const turnosData = agenda.refrescarTurnosSegunDisponibilidadDe(medico);
  let creados = 0;

 

  for (const data of turnosData) {
    const haySolapamiento = ocupados.some((o) => seSolapa(data, o));
    if (!haySolapamiento) {
      await turnoRepository.create(data);
      creados++;
    }
  }
  return creados;
}

export const turnoGeneratorJob = {
  async regenerarTurnos(medicoId) {
    setImmediate(async () => {
      try {
        console.log(`[TurnoGeneratorJob] Iniciando regeneración para médico ${medicoId}`);
        await regenerarTurnosParaMedico(medicoId);
        console.log(`[TurnoGeneratorJob] Regeneración completada para médico ${medicoId}`);
      } catch (error) {
        console.error("[TurnoGeneratorJob] Error en la regeneración de turnos:", error);
      }
    });
  },
};
