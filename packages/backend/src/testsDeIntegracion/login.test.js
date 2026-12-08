import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import bcrypt from 'bcryptjs';
import request from 'supertest';

import app from '../app.js';
import { UsuarioModel } from '../models/UsuarioModel.js';
import { PacienteModel } from '../models/PacienteModel.js';

describe('POST /auth/login (Test de Integración - Capa de Controladores)', () => {
  let mongoServer;
  let paciente;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());

    const usuario = await UsuarioModel.create({
      nombreUsuario: 'juan_perez',
      password: await bcrypt.hash('paciente123', 10),
    });

    paciente = await PacienteModel.create({
      usuario: usuario._id,
      dni: '30123456',
      nombre: 'Juan Perez',
    });
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
    await mongoServer.stop();
  });

  test('debería loguear exitosamente con credenciales válidas y devolver accessToken + datos del usuario', async () => {
    const response = await request(app)
      .post('/auth/login')
      .send({ nombreUsuario: 'juan_perez', password: 'paciente123' });

    expect(response.status).toBe(200);
    expect(typeof response.body.accessToken).toBe('string');
    expect(response.body.accessToken.length).toBeGreaterThan(0);

    expect(response.body.user).toEqual({
      idUsuario: expect.any(String),
      nombreUsuario: 'juan_perez',
      rol: 'PACIENTE',
      medicoId: null,
      pacienteId: paciente._id.toString(),
    });

    // El refresh token debe viajar como cookie HttpOnly, no en el body
    const cookies = response.headers['set-cookie'] ?? [];
    expect(cookies.some((c) => c.startsWith('refreshToken=') && c.includes('HttpOnly'))).toBe(true);
  });

  test('debería rechazar el login con contraseña incorrecta (401)', async () => {
    const response = await request(app)
      .post('/auth/login')
      .send({ nombreUsuario: 'juan_perez', password: 'contraseñaIncorrecta' });

    expect(response.status).toBe(401);
    expect(response.body.accessToken).toBeUndefined();
  });

  test('debería rechazar el login de un usuario inexistente (401)', async () => {
    const response = await request(app)
      .post('/auth/login')
      .send({ nombreUsuario: 'no_existe', password: 'cualquiera' });

    expect(response.status).toBe(401);
  });

  test('debería rechazar el login si falta la contraseña (400)', async () => {
    const response = await request(app)
      .post('/auth/login')
      .send({ nombreUsuario: 'juan_perez' });

    expect(response.status).toBe(400);
  });
});
