import { Notificacion } from "./Notificacion.js";
import { EstadoTurno } from "../enums/EstadoTurno.js";
import { formatearFechaHora } from "../../utils/formatearFecha.js";

export class FactoryNotificacion
{
    constructor()
    {
        this.notificaciones = [];
    }

   static DEFAULT_idioma = "es";

   messages = {
    es: {
      turno: {
        reservado:       "El paciente {paciente} ha reservado un turno de {detalle} para el {fecha}.",
        confirmado:      "Tu turno fue confirmado, {paciente}.",
        cancelado:       "Tu turno fue cancelado por {usuario}.",
        realizado:       "Tu turno fue marcado como realizado.",
        recordatorio:    "Paciente: {nombre} - DNI: {dni} - Especialidad: {practica}",
        turnoConfirmado: "Turno Confirmado",
      }
    },
    en: {
      turno: {
        reservado:       "Patient {paciente} booked an appointment for {detalle} on {fecha}.",
        confirmado:      "Your appointment is confirmed, {paciente}.",
        cancelado:       "Your appointment has been cancelled by {usuario}.",
        realizado:       "Your appointment was marked as completed.",
        recordatorio:    "Patient: {nombre} - ID: {dni} - Specialty: {practica}",
        turnoConfirmado: "Appointment Confirmed",
      }
    },
    pt: {
      turno: {
        reservado:       "O paciente {paciente} reservou uma consulta de {detalle} para o {fecha}.",
        confirmado:      "Sua consulta foi confirmada, {paciente}.",
        cancelado:       "Sua consulta foi cancelada por {usuario}.",
        realizado:       "Sua consulta foi marcada como realizada.",
        recordatorio:    "Paciente: {nombre} - RG: {dni} - Especialidade: {practica}",
        turnoConfirmado: "Consulta Confirmada",
      }
    }
   };

    // Método que va a realizar la traducción del mensaje según idioma elegido
  static HandlerTraductorMensaje(key, vars = {}, idiomaFunction = FactoryNotificacion.DEFAULT_idioma) {
    const instancia = new FactoryNotificacion();
    const idioma = instancia.messages[idiomaFunction] ?? instancia.messages[FactoryNotificacion.DEFAULT_idioma];

    const template = key
      .split(".")
      .reduce((obj, k) => obj?.[k], idioma);

    if (!template) return '';

    return template.replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? `{${name}}`);
  }
  
  handlers = {
     DISPONIBLE: (turno, idioma) => 
      new Notificacion(
        null,
        turno.usuarioIdMedico || turno.medico?.usuario || turno.medico?.nombre || "Médico",
        "SISTEMA",
        FactoryNotificacion.HandlerTraductorMensaje("turno.disponible", { medico: turno.medico?.nombre || "Médico" }, idioma)
      ),
    RESERVADO: (turno, idioma) =>
      new Notificacion(
        null,
        turno.usuarioIdMedico || turno.medico?.usuario || turno.medico?.nombre || "Médico",
        turno.usuarioIdPaciente || turno.paciente?.usuario || turno.paciente?.nombre || "Paciente",
        FactoryNotificacion.HandlerTraductorMensaje("turno.reservado", {
          paciente: turno.paciente?.nombre || "Un paciente",
          detalle: turno.practica?.nombre || turno.especialidad?.nombre || "una consulta",
          fecha: formatearFechaHora(turno.fechaHora)
        }, idioma)
      ),

    CONFIRMADO: (turno, idioma) =>
      new Notificacion(
        null,
        turno.usuarioIdPaciente || turno.paciente?.usuario || turno.paciente?.nombre || "Paciente",
        turno.usuarioIdMedico || turno.medico?.usuario || turno.medico?.nombre || "Médico",
        FactoryNotificacion.HandlerTraductorMensaje("turno.confirmado", { paciente: turno.paciente?.nombre || "Paciente" }, idioma)
      ),

    REALIZADO: (turno, idioma) =>
      new Notificacion(
        null,
        turno.usuarioIdPaciente || turno.paciente?.usuario || turno.paciente?.nombre || turno.paciente || 'Paciente',
        turno.usuarioIdMedico || turno.medico?.usuario || turno.medico?.nombre || turno.medico || 'Médico',
        FactoryNotificacion.HandlerTraductorMensaje('turno.realizado', {}, idioma)
      ),

    CANCELADO: (turno, idioma) => {
      // El rol de quién canceló viene explícito desde turnoService (canceladoPorRol),
      // ya que no se puede reconstruir de forma confiable desde historialEstados
      // (ahí se persiste "quien" con el id propio de Paciente/Medico, no el de Usuario).
      const esPaciente = turno.canceladoPorRol === 'PACIENTE';
      const quienCancelo = esPaciente ? (turno.paciente?.nombre || "El paciente") : (turno.medico?.nombre || "El médico");

      const destinatario = esPaciente
        ? (turno.usuarioIdMedico || turno.medico?.usuario || turno.medico?.nombre)
        : (turno.usuarioIdPaciente || turno.paciente?.usuario || turno.paciente?.nombre);
      const remitente = esPaciente
        ? (turno.usuarioIdPaciente || turno.paciente?.usuario || turno.paciente?.nombre)
        : (turno.usuarioIdMedico || turno.medico?.usuario || turno.medico?.nombre);

      return new Notificacion(
        null,
        destinatario || "Destinatario",
        remitente || "Remitente",
        FactoryNotificacion.HandlerTraductorMensaje("turno.cancelado", { usuario: quienCancelo }, idioma)
      );
    },

    RECORDATORIO: (turno, idioma) =>
      new Notificacion(
        null,
        turno.paciente?.usuario || turno.paciente?.nombre || "Paciente",
        "SISTEMA",
        FactoryNotificacion.HandlerTraductorMensaje("turno.recordatorio", {
          nombre: turno.paciente?.nombre || "Paciente",
          dni: turno.paciente?.dni || "DNI",
          practica: turno.practica?.nombre || turno.especialidad?.nombre || "Consulta Médica"
        }, idioma)
      )
  };

   static crearSegunEstadoTurno(turno) {
     const factory = new FactoryNotificacion();
     return factory.crearSegunEstadoTurno(turno);
   }

   crearSegunEstadoTurno(turno) {
    const idioma = FactoryNotificacion.DEFAULT_idioma;
    const estado = turno.estado || turno.estadoTurno;
    if (!estado) return;

    const handler = this.handlers[estado];

    if (!handler) {
      console.warn(`[Turno] Estado sin handler: "${estado}"`);
      return;
    }

    const notif = handler(turno, idioma);
    if (notif) {
      this.notificaciones.push(notif);
    }
    return notif;
  }

    enviarTodas() 
    {
        this.notificaciones.forEach(element => {
            // Si tiene una función de envío, se ejecuta. De lo contrario, se loguea.
            if (typeof element.send === "function") {
                element.send();
            } else {
                console.log(`[FactoryNotificacion] Notificación enviada: ${element.mensaje}`);
            }
        });

        this.notificaciones = [];
    }
}