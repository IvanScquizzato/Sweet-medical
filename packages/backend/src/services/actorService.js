import { usuarioRepository } from '../repositories/UsuarioRepository.js';

export async function esMedico(usuarioId) {
  const { tipo } = await usuarioRepository.obtenerRol(usuarioId);
  return tipo === 'MEDICO';
}

export async function esPaciente(usuarioId) {
  const { tipo } = await usuarioRepository.obtenerRol(usuarioId);
  return tipo === 'PACIENTE';
}

export async function obtenerRolUsuario(usuarioId) {
  return usuarioRepository.obtenerRol(usuarioId);
}
