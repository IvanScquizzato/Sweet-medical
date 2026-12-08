import { Practica } from "../serviciosyCatalogo/Practica.js";
import { EstadoTurno } from "../enums/EstadoTurno.js";

const SEMANAS_A_GENERAR = 2;

const DIA_A_NUMERO = {
  DOMINGO: 0,
  LUNES: 1,
  MARTES: 2,
  MIERCOLES: 3,
  JUEVES: 4,
  VIERNES: 5,
  SABADO: 6,
};

function parsearHora(horaStr) {
  const [horas, minutos] = horaStr.split(":").map(Number);
  return { horas, minutos };
}

export function generarLotesHorario(fecha, horaDesde, horaHasta, duracionMins) {
  const slots = [];
  const inicio = parsearHora(horaDesde);
  const fin = parsearHora(horaHasta);

  let cursor = new Date(fecha);
  cursor.setHours(inicio.horas, inicio.minutos, 0, 0);

  const limite = new Date(fecha);
  limite.setHours(fin.horas, fin.minutos, 0, 0);

  while (cursor < limite) {
    slots.push(new Date(cursor));
    cursor = new Date(cursor.getTime() + duracionMins * 60 * 1000);
  }

  return slots;
}

export function fechasParaDia(diaSemana, semanas) {
  const fechas = [];
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const objetivo = DIA_A_NUMERO[diaSemana];

  for (let i = 0; i < semanas * 7; i++) {
    const fecha = new Date(hoy);
    fecha.setDate(hoy.getDate() + i);
    if (fecha.getDay() === objetivo) {
      fechas.push(fecha);
    }
  }

  return fechas;
}

export class Agenda {
  generarTurnosPara(servicio, medico) {
    const tipo = servicio instanceof Practica || servicio.codigo !== undefined ? "practica" : "especialidad";
    return this._buildTurnos(servicio, tipo, medico);
  }

  refrescarTurnosSegunDisponibilidadDe(medico) {
    const turnos = [];

    for (const especialidad of medico.especialidades || []) {
      turnos.push(...this._buildTurnos(especialidad, "especialidad", medico));
    }

    for (const practica of medico.practicas || []) {
      turnos.push(...this._buildTurnos(practica, "practica", medico));
    }

    return turnos;
  }

  _buildTurnos(servicio, tipo, medico) {
    const turnos = [];
    const duracion = servicio.duracionTurnoEnMins || 30;
    for (const disp of medico.disponibilidades || []) {
      const fechas = fechasParaDia(disp.diaSemana, SEMANAS_A_GENERAR);

      for (const fecha of fechas) {
        const slots = generarLotesHorario(fecha, disp.horaDesde, disp.horaHasta, duracion);

        for (const slot of slots) {
          const slotFin = new Date(slot.getTime() + duracion * 60 * 1000);
          turnos.push({
            medico: medico._id,
            fechaHora: slot,
            fechaHoraFin: slotFin,
            sede: disp.sede,
            practica: tipo === "practica" ? servicio._id : null,
            especialidad: tipo === "especialidad" ? servicio._id : null,
            estado: EstadoTurno.DISPONIBLE,
            costo: servicio.costoConsulta || servicio.costo || 0,
          });
        }
      }
    }

    return turnos;
  }
}
