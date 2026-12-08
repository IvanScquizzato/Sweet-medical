import { BaseRepository } from './BaseRepository.js';
import { EspecialidadModel } from '../models/EspecialidadModel.js';

class EspecialidadRepository extends BaseRepository {
  constructor() {
    super(EspecialidadModel);
  }
}
export const especialidadRepository = new EspecialidadRepository();
