import { EstadoTurno } from "../enums/EstadoTurno.js";
import { CambioEstadoTurno } from "./CambioEstadoTurno.js";
import { FactoryNotificacion } from "../notificaciones/FactoryNotificacion.js";
export class Turno{
    static id_actual = 0;

    constructor(medico, fechaHora, sede, practica, especialidad, fechaHoraFin, id = null){
        this.id = id || (Turno.id_actual).toString().padStart(6,'0');
        if (!id) {
            Turno.id_actual++;
        }
        this.medico = medico;
        this.paciente = undefined;
        this.fechaHora = fechaHora;
        this.fechaHoraFin = fechaHoraFin;
        this.sede = sede;
        this.practica = practica;
        this.especialidad = especialidad;
        this.estado = EstadoTurno.DISPONIBLE;
        this.historialEstados = [];
        this.costo = undefined;
    }

    actualizarEstado(nuevoEstado, quien, motivo){
        this.historialEstados.push(new CambioEstadoTurno(nuevoEstado, this, quien, motivo));
        this.estado = nuevoEstado;
        FactoryNotificacion.crearSegunEstadoTurno(this);
    }

}