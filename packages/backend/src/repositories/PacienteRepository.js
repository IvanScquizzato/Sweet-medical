import { BaseRepository } from './BaseRepository.js';
import { PacienteModel } from '../models/PacienteModel.js';

class PacienteRepository extends BaseRepository {
  constructor() {
    super(PacienteModel);
  }
  
  async findByDni(dni) {
    return await this.findOne({ dni });
  }

  async findByUsuarioId(usuarioId) {
    return this.findOne({ usuario: usuarioId });
  }
}
export const pacienteRepository = new PacienteRepository();
