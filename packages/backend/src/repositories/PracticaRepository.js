import { BaseRepository } from './BaseRepository.js';
import { PracticaModel } from '../models/PracticaModel.js';

class PracticaRepository extends BaseRepository {
  constructor() {
    super(PracticaModel);
  }
}
export const practicaRepository = new PracticaRepository();
