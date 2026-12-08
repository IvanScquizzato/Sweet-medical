import mongoose from 'mongoose';
import { Turno } from '../domain/turnosyAgenda/Turno.js';

const cambioEstadoSchema = new mongoose.Schema({
  estado: { type: String, required: true },
  fecha: { type: Date, default: Date.now },
  quien: { type: String },
  motivo: { type: String }
});

const schema = new mongoose.Schema({
  medico: { type: mongoose.Schema.Types.ObjectId, ref: 'Medico', required: true },
  paciente: { type: mongoose.Schema.Types.ObjectId, ref: 'Paciente' },
  fechaHora: { type: Date, required: true },
  fechaHoraFin: { type: Date },
  sede: { type: mongoose.Schema.Types.ObjectId, ref: 'Sede', required: true },
  practica: { type: mongoose.Schema.Types.ObjectId, ref: 'Practica' },
  especialidad: { type: mongoose.Schema.Types.ObjectId, ref: 'Especialidad' },
  estado: { type: String, required: true, default: 'DISPONIBLE' },
  historialEstados: [cambioEstadoSchema],
  costo: { type: Number }
}, { timestamps: true });

schema.loadClass(Turno);
export const TurnoModel = mongoose.model('Turno', schema);
