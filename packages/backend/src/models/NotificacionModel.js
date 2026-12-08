import mongoose from 'mongoose';
import { Notificacion } from '../domain/notificaciones/Notificacion.js';

const schema = new mongoose.Schema({
  destinatario: { type: String, required: true },
  remitente: { type: String, required: true },
  mensaje: { type: String, required: true },
  fechaHoraCreacion: { type: Date, default: Date.now },
  fechaHoraLeida: { type: Date },
  leida: { type: Boolean, default: false }
}, { timestamps: true });

schema.loadClass(Notificacion);

export const NotificacionModel = mongoose.model('Notificacion', schema);
