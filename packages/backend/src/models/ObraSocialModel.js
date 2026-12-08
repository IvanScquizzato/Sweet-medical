import mongoose from 'mongoose';
import { ObraSocial } from '../domain/obrasSociales/ObraSocial.js';

const schema = new mongoose.Schema({
  nombre: { type: String, required: true },
  planes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Plan' }]
}, { timestamps: true });

schema.loadClass(ObraSocial);
export const ObraSocialModel = mongoose.model('ObraSocial', schema);
