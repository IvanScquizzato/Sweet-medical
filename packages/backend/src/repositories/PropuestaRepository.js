import { BaseRepository } from './BaseRepository.js';
import { PropuestaModel } from '../models/PropuestaModel.js';
import { PropuestaEstado } from '../domain/enums/PropuestaEstado.js';

class PropuestaRepository extends BaseRepository {
  constructor() {
    super(PropuestaModel);
  }

  async findPendienteByTurnoId(turnoId) {
    return this.findOne({ turnoId, estado: PropuestaEstado.PENDIENTE });
  }
}
export const propuestaRepository = new PropuestaRepository();
