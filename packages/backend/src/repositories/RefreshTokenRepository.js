import { BaseRepository } from './BaseRepository.js';
import { RefreshTokenModel } from '../models/RefreshTokenModel.js';

class RefreshTokenRepository extends BaseRepository {
  constructor() {
    super(RefreshTokenModel);
  }

  async findByTokenHash(tokenHash) {
    return this.findOne({ tokenHash });
  }

  async revocar(tokenHash, replacedByTokenHash = null) {
    return this.model.findOneAndUpdate(
      { tokenHash },
      { $set: { revoked: true, replacedByTokenHash } },
      { returnDocument: 'after' }
    ).exec();
  }

  async revocarTodosDeUsuario(usuarioId) {
    return this.model.updateMany(
      { usuario: usuarioId, revoked: false },
      { $set: { revoked: true } }
    ).exec();
  }
}

export const refreshTokenRepository = new RefreshTokenRepository();
