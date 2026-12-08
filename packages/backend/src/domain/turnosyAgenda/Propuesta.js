import { PropuestaEstado } from "../enums/PropuestaEstado.js";

export class Propuesta{
    constructor(turnoId, fechaHora, motivo, generadorId){
        this.turnoId = turnoId;
        this.fechaHora = fechaHora;
        this.motivo = motivo;
        this.generadorId = generadorId;
        this.estado = PropuestaEstado.PENDIENTE;
    }
}
