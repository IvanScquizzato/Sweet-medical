export class Notificacion {
    constructor(id, destinatario, remitente, mensaje, fechaHoraCreacion, fechaHoraLeida, leida) {
        this.id = id || [...Array(24)].map(() => Math.floor(Math.random() * 16).toString(16)).join('');
        this.destinatario = destinatario;
        this.remitente = remitente;
        this.mensaje = mensaje;
        this.fechaHoraCreacion = fechaHoraCreacion || Date.now();
        this.fechaHoraLeida = fechaHoraLeida || null;
        this.leida = leida !== undefined ? leida : false;
    }

    marcarComoLeida() {
        this.fechaHoraLeida = Date.now();
        this.leida = true;
    }

    marcarComoNoLeida() {
        this.fechaHoraLeida = null;
        this.leida = false;
    }
}
