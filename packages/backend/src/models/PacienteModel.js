import mongoose from 'mongoose';
import { Paciente } from '../domain/actoresySede/Paciente.js';

const schema = new mongoose.Schema({
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  dni: { type: String, required: true, unique: true },
  nombre: { type: String, required: true },
  obraSocial: { type: mongoose.Schema.Types.ObjectId, ref: 'ObraSocial' },
  plan: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan' }
}, { timestamps: true });

schema.loadClass(Paciente);
export const PacienteModel = mongoose.model('Paciente', schema);
