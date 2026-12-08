import { BaseRepository } from './BaseRepository.js';
import { ObraSocialModel } from '../models/ObraSocialModel.js';

class ObraSocialRepository extends BaseRepository {
  constructor() {
    super(ObraSocialModel);
  }
}
export const obraSocialRepository = new ObraSocialRepository();
