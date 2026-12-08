import mongoose from 'mongoose';
import { Practica } from '../domain/serviciosyCatalogo/Practica.js';

const schema = new mongoose.Schema({
  codigo: { type: String, required: true },
  nombre: { type: String, required: true },
  duracionTurnoEnMins: { type: Number, required: true },
  costo: { type: Number, required: true }
}, { timestamps: true });

schema.loadClass(Practica);
export const PracticaModel = mongoose.model('Practica', schema);
