import { BaseRepository } from './BaseRepository.js';
import { MedicoModel } from '../models/MedicoModel.js';

class MedicoRepository extends BaseRepository {
  constructor() {
    super(MedicoModel);
  }

  async findByUsuarioId(usuarioId) {
    return this.findOne({ usuario: usuarioId });
  }
  async findServiciosByMedicoId(medicoId){
    return this.model.findById(medicoId).populate('especialidades').populate('practicas')
  }
  async findMedicoWithDisponibilidades(medicoId){
    return this.model.findById(medicoId).populate({
      path: 'disponibilidades',          // 1st level field
      populate: {
        path: 'sede'       // 2nd level field (inside author)
      }
    })
  }
}
export const medicoRepository = new MedicoRepository();
