import { BaseRepository } from './BaseRepository.js';
import { UsuarioModel } from '../models/UsuarioModel.js';
import { medicoRepository } from './MedicoRepository.js';
import { pacienteRepository } from './PacienteRepository.js';
import { NotFoundError } from '../errors/AppError.js';

class UsuarioRepository extends BaseRepository {
  constructor() {
    super(UsuarioModel);
  }

  async findByNombreUsuario(nombreUsuario) {
    return this.findOne({ nombreUsuario });
  }

  async obtenerRol(usuarioId) {
    const medico = await medicoRepository.findByUsuarioId(usuarioId);
    const paciente = await pacienteRepository.findByUsuarioId(usuarioId);

    if (medico) {
      return { tipo: 'MEDICO', medico, paciente: null };
    }

    if (paciente) {
      return { tipo: 'PACIENTE', medico: null, paciente };
    }
    throw new NotFoundError(`No existe perfil de médico ni paciente para el usuario ${usuarioId}`);
  }
}

export const usuarioRepository = new UsuarioRepository();
