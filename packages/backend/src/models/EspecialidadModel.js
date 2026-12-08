import mongoose from 'mongoose';
import { Especialidad } from '../domain/serviciosyCatalogo/Especialidad.js';

const schema = new mongoose.Schema({
  nombre: { type: String, required: true },
  duracionTurnoEnMins: { type: Number, required: true },
  costoConsulta: { type: Number, required: true }
}, { timestamps: true});

schema.loadClass(Especialidad);
export const EspecialidadModel = mongoose.model('Especialidad', schema);
