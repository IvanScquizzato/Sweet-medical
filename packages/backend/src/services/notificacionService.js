import { FactoryNotificacion } from '../domain/notificaciones/FactoryNotificacion.js';
import { NotificacionRepository } from '../repositories/NotificacionRepository.js';
import { Notificacion } from '../domain/notificaciones/Notificacion.js';

export class EmailChannel {
  async enviar(destinatario, mensaje) {
    console.log(`[EmailChannel] Enviando mail a ${destinatario}: ${mensaje}`);
    return true;
  }
}

export class SmsChannel {
  async enviar(destinatario, mensaje) {
    console.log(`[SmsChannel] Enviando SMS a ${destinatario}: ${mensaje}`);
    return true;
  }
}

export class NotificacionService {

  constructor(
    repository = new NotificacionRepository(),
    factory = new FactoryNotificacion(),
    emailChannel = new EmailChannel(),
    smsChannel = new SmsChannel()
  ) {
    this.repo = repository;
    this.factory = factory;
    this.emailChannel = emailChannel;
    this.smsChannel = smsChannel;
  }

  async notificarReserva(turno) {
    this.factory.crearSegunEstadoTurno(turno);
    await this.persistirYLimpiar();
  }

  async notificarConfirmacion(turno) {
    this.factory.crearSegunEstadoTurno(turno);
    await this.persistirYLimpiar();
  }

  async notificarCancelacion(turno, canceladoPorRol, motivo) {
    // No se puede spreadear un documento de Mongoose ({...turno}) porque sus campos
    // reales no son propiedades propias enumerables: se pierden todos (estado, medico, etc.)
    turno.motivo = motivo;
    turno.canceladoPorRol = canceladoPorRol; // 'PACIENTE' | 'MEDICO'
    this.factory.crearSegunEstadoTurno(turno);
    await this.persistirYLimpiar();
  }

  async notificarRealizacion(turno) {
    this.factory.crearSegunEstadoTurno(turno);
    await this.persistirYLimpiar();
  }

  async notificarRecordatorio(turno) {
    turno.estadoTurno = 'RECORDATORIO';
    this.factory.crearSegunEstadoTurno(turno);
    await this.persistirYLimpiar();
  }

  async crearNotificacion(destinatario, mensaje) {
    const notificacion = new Notificacion(null, destinatario, "SISTEMA", mensaje);
    await this.repo.save(notificacion);
    try {
      await this.enviarMensaje(destinatario, mensaje);
    } catch (error) {
      console.error(`[NotificacionService] Fallaron todos los canales de envío para ${destinatario}:`, error.message);
    }
  }

  async getNoLeidas(userId) {
    return this.repo.findByDestinatarioAndLeida(userId, false);
  }

  async getLeidas(userId) {
    return this.repo.findByDestinatarioAndLeida(userId, true);
  }

  async marcarComoLeida(notifId, userId) {
    const notif = await this.repo.findById(notifId);

    if (!notif) {
      throw new Error(`Notificación "${notifId}" no encontrada.`);
    }

    const destId = (typeof notif.destinatario === 'object' && notif.destinatario !== null)
      ? (notif.destinatario.id || notif.destinatario._id?.toString() || notif.destinatario.toString())
      : notif.destinatario;

    if (destId !== userId) {
      throw new Error('No tenés permiso para marcar esta notificación como leída.');
    }

    notif.marcarComoLeida();
    await this.repo.update(notif);
    return notif;
  }

  async marcarComoNoLeida(notifId, userId) {
    const notif = await this.repo.findById(notifId);

    if (!notif) {
      throw new Error(`Notificación "${notifId}" no encontrada.`);
    }

    const destId = (typeof notif.destinatario === 'object' && notif.destinatario !== null)
      ? (notif.destinatario.id || notif.destinatario._id?.toString() || notif.destinatario.toString())
      : notif.destinatario;

    if (destId !== userId) {
      throw new Error('No tenés permiso para marcar esta notificación como no leída.');
    }

    notif.marcarComoNoLeida();
    await this.repo.update(notif);
    return notif;
  }

  validarPermisoDestinatario(notif, userId) {
    const destId = (typeof notif.destinatario === 'object' && notif.destinatario !== null)
      ? (notif.destinatario.id || notif.destinatario._id?.toString() || notif.destinatario.toString())
      : notif.destinatario;

    if (destId !== userId) {
      throw new Error('No tenés permiso para modificar esta notificación.');
    }
  }

  async eliminar(notifId, userId) {
    const notif = await this.repo.findById(notifId);

    if (!notif) {
      throw new Error(`Notificación "${notifId}" no encontrada.`);
    }

    this.validarPermisoDestinatario(notif, userId);
    await this.repo.delete(notifId);
    return { message: 'Notificación eliminada exitosamente' };
  }

  async eliminarTodas(userId) {
    const resultado = await this.repo.deleteAllByDestinatario(userId);
    return {
      message: 'Notificaciones eliminadas exitosamente',
      eliminadas: resultado.deletedCount || 0,
    };
  }

  /**
   * Envía un mensaje a un destinatario utilizando el canal principal (Email) con lógica de reintentos
   * y fallback automático al canal secundario (SMS) si falla el principal.
   */
  async enviarMensaje(destinatario, mensaje, retriesLimit = 3, baseDelay = 5) {
    try {
      // 1. Intentar enviar por Email con exponencial backoff
      await this.enviarConReintento(this.emailChannel, destinatario, mensaje, retriesLimit, baseDelay);
    } catch (emailError) {
      console.warn(`[NotificacionService] Falló el canal Email. Detalle: ${emailError.message}. Aplicando fallback a SMS...`);
      // 2. Fallback: Intentar por SMS con exponencial backoff
      await this.enviarConReintento(this.smsChannel, destinatario, mensaje, retriesLimit, baseDelay);
    }
  }

  /**
   * Ejecuta el envío sobre un canal aplicando reintento con backoff exponencial.
   */
  async enviarConReintento(channel, destinatario, mensaje, retries, delay) {
    let attempt = 0;
    while (attempt <= retries) {
      try {
        await channel.enviar(destinatario, mensaje);
        return true;
      } catch (error) {
        attempt++;
        if (attempt > retries) {
          throw error;
        }
        const backoffDelay = delay * Math.pow(2, attempt - 1);
        await new Promise((resolve) => setTimeout(resolve, backoffDelay));
      }
    }
  }

  async persistirYLimpiar() {
    const pendientes = [...this.factory.notificaciones];
    await Promise.all(pendientes.map(async (n) => {
      await this.repo.save(n);

      const destinatarioName = n.destinatario?.nombreUsuario || n.destinatario?.nombre || 'usuario';
      try {
        await this.enviarMensaje(destinatarioName, n.mensaje);
      } catch (error) {
        console.error(`[NotificacionService] Fallaron todos los canales de envío para ${destinatarioName}:`, error.message);
      }
    }));
    this.factory.notificaciones = [];
  }
}

export const notificacionService = new NotificacionService();