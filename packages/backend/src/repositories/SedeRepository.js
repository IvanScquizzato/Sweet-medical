import { BaseRepository } from './BaseRepository.js';
import { SedeModel } from '../models/SedeModel.js';

class SedeRepository extends BaseRepository {
  constructor() {
    super(SedeModel);
  }
}
export const sedeRepository = new SedeRepository();
