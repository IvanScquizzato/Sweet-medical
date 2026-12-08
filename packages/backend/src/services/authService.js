import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { usuarioRepository } from '../repositories/UsuarioRepository.js';
import { refreshTokenRepository } from '../repositories/RefreshTokenRepository.js';
import { UnauthorizedError } from '../errors/AppError.js';

const ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN || '15m';
const REFRESH_EXPIRES_DIAS = 30;

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export class AuthService {

  async login(nombreUsuario, password) {
    const usuario = await usuarioRepository.findByNombreUsuario(nombreUsuario);
    if (!usuario) {
      throw new UnauthorizedError('Credenciales inválidas');
    }

    const validPassword = await bcrypt.compare(password, usuario.password);
    if (!validPassword) {
      throw new UnauthorizedError('Credenciales inválidas');
    }

    const user = await this.construirUserPayload(usuario);
    const accessToken = this.emitirAccessToken(user);
    const refreshToken = await this.emitirRefreshToken(usuario._id);

    return { user, accessToken, refreshToken };
  }

  async refresh(refreshToken) {
    const stored = await this.validarRefreshToken(refreshToken);

    const usuario = await usuarioRepository.findById(stored.usuario);
    if (!usuario) {
      throw new UnauthorizedError('Usuario inexistente');
    }

    const nuevoRefreshToken = await this.emitirRefreshToken(usuario._id);
    await refreshTokenRepository.revocar(stored.tokenHash, hashToken(nuevoRefreshToken));

    const user = await this.construirUserPayload(usuario);
    const accessToken = this.emitirAccessToken(user);

    return { user, accessToken, refreshToken: nuevoRefreshToken };
  }

  async logout(refreshToken) {
    if (!refreshToken) return;
    await refreshTokenRepository.revocar(hashToken(refreshToken));
  }

  async validarRefreshToken(refreshToken) {
    if (!refreshToken) {
      throw new UnauthorizedError('Refresh token no proporcionado');
    }
    const stored = await refreshTokenRepository.findByTokenHash(hashToken(refreshToken));
    if (!stored || stored.revoked || stored.expiresAt < new Date()) {
      throw new UnauthorizedError('Refresh token inválido o expirado');
    }
    return stored;
  }

  async construirUserPayload(usuario) {
    const { tipo, medico, paciente } = await usuarioRepository.obtenerRol(usuario._id.toString());
    return {
      idUsuario: usuario._id.toString(),
      nombreUsuario: usuario.nombreUsuario,
      rol: tipo,
      medicoId: medico ? medico._id.toString() : null,
      pacienteId: paciente ? paciente._id.toString() : null,
    };
  }

  emitirAccessToken(userPayload) {
    return jwt.sign(userPayload, process.env.JWT_SECRET, {
      expiresIn: ACCESS_EXPIRES_IN,
    });
  }

  async emitirRefreshToken(usuarioId) {
    const token = crypto.randomBytes(48).toString('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + REFRESH_EXPIRES_DIAS);

    await refreshTokenRepository.create({
      tokenHash: hashToken(token),
      usuario: usuarioId,
      expiresAt,
    });

    return token;
  }
}

export const authService = new AuthService();
