import { BaseRepository } from './BaseRepository.js';
import { NotificacionModel } from '../models/NotificacionModel.js';

export class NotificacionRepository extends BaseRepository {
  constructor() {
    super(NotificacionModel);
  }

  /**
   * @param {string}  userId
   * @param {boolean} leida
   * @returns {Promise<object[]>}
   */
  async findByDestinatarioAndLeida(userId, leida) {
    return await this.find({
      leida: leida,
      $or: [
        { destinatario: userId },
        { "destinatario.id": userId },
        { "destinatario._id": userId }
      ]
    });
  }

  async deleteAllByDestinatario(userId) {
    return await this.model.deleteMany({
      $or: [
        { destinatario: userId },
        { "destinatario.id": userId },
        { "destinatario._id": userId }
      ]
    }).exec();
  }
}