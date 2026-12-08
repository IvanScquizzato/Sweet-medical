import mongoose from 'mongoose';
import { Usuario } from '../domain/actoresySede/Usuario.js';

const schema = new mongoose.Schema({
  nombreUsuario: { type: String, required: true, unique: true },
  password: { type: String, required: true }
}, { timestamps: true });

schema.loadClass(Usuario);
export const UsuarioModel = mongoose.model('Usuario', schema);
