import { BaseRepository } from './BaseRepository.js';
import { PlanModel } from '../models/PlanModel.js';

class PlanRepository extends BaseRepository {
  constructor() {
    super(PlanModel);
  }
}
export const planRepository = new PlanRepository();
