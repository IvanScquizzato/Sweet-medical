import mongoose from 'mongoose';
import { Propuesta } from '../domain/turnosyAgenda/Propuesta.js';
import { PropuestaEstado } from '../domain/enums/PropuestaEstado.js';

const schema = new mongoose.Schema({
    generadorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
    fechaHora: { type: Date, required: true },
    turnoId: { type: mongoose.Schema.Types.ObjectId, ref: 'Turno', required: true },
    motivo: { type: String, required: true },
    estado: { type: String, required: true, enum: Object.values(PropuestaEstado), default: PropuestaEstado.PENDIENTE },
}, { timestamps: true });

schema.loadClass(Propuesta);
export const PropuestaModel = mongoose.model('Propuesta', schema);
