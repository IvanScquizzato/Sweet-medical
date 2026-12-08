import mongoose from 'mongoose';
import { Sede } from '../domain/actoresySede/Sede.js';

const schema = new mongoose.Schema({
  nombre: { type: String, required: true },
  direccion: { type: String, required: true }
}, { timestamps: true });

schema.loadClass(Sede);
export const SedeModel = mongoose.model('Sede', schema);
