import mongoose from 'mongoose';
import { Plan } from '../domain/obrasSociales/Plan.js';

const schema = new mongoose.Schema({
  nombre: { type: String, required: true },
  coberturasEspecialidad: [{
    especialidad: { type: mongoose.Schema.Types.ObjectId, ref: 'Especialidad' },
    nivel: { type: String },
    porcentaje: { type:Number}
  }],
  coberturasPractica: [{
    practica: { type: mongoose.Schema.Types.ObjectId, ref: 'Practica' },
    nivel: { type: String },
    porcentaje: { type:Number}
  }]
}, { timestamps: true });

schema.loadClass(Plan);
export const PlanModel = mongoose.model('Plan', schema);
