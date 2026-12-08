import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';

import app from '../app.js';
import jwt from 'jsonwebtoken';
import { regenerarTurnosParaMedico } from '../jobs/turnoGeneratorJob.js';
import { PacienteModel } from '../models/PacienteModel.js';
import { PlanModel } from '../models/PlanModel.js';
import { UsuarioModel } from '../models/UsuarioModel.js';
import { MedicoModel } from '../models/MedicoModel.js';
import { EspecialidadModel } from '../models/EspecialidadModel.js';
import { PracticaModel } from '../models/PracticaModel.js';
import { SedeModel } from '../models/SedeModel.js';
import { TurnoModel } from '../models/TurnoModel.js';
import { DiaSemana } from '../domain/enums/DiaSemana.js';

describe('debug generador mixto', () => {
  let mongoServer;

  beforeAll(async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
    await mongoServer.stop();
  });

  test('medico con especialidad y practica: turnos generados y busqueda via HTTP', async () => {
    const userPaciente = await UsuarioModel.create({ nombreUsuario: 'juan_perez', password: 'x' });
    const userMedico = await UsuarioModel.create({ nombreUsuario: 'dr_test', password: 'x' });
    const cardiologia = await EspecialidadModel.create({ nombre: 'Cardiología', duracionTurnoEnMins: 30, costoConsulta: 5000 });
    const ecg = await PracticaModel.create({ codigo: 'ECG-1', nombre: 'Electrocardiograma', duracionTurnoEnMins: 20, costo: 2000 });
    const sede = await SedeModel.create({ nombre: 'Sede Test', direccion: 'x' });

    const disponibilidades = Object.values(DiaSemana).map(dia => ({
      diaSemana: dia, horaDesde: '08:00', horaHasta: '20:00', sede: sede._id,
    }));

    const medico = await MedicoModel.create({
      usuario: userMedico._id, matricula: 'MN-1', nombre: 'Dr. Test',
      especialidades: [cardiologia._id],
      practicas: [ecg._id],
      disponibilidades,
    });

    const plan = await PlanModel.create({
      nombre: 'Plan Oro',
      coberturasEspecialidad: [{ especialidad: cardiologia._id, nivel: 'TOTAL', porcentaje: 0 }],
      coberturasPractica: [{ practica: ecg._id, nivel: 'PARCIAL', porcentaje: 0.7 }],
    });
    const paciente = await PacienteModel.create({ usuario: userPaciente._id, dni: '1', nombre: 'Juan Perez', plan: plan._id });

    const creados = await regenerarTurnosParaMedico(medico._id.toString());
    console.log('turnos creados:', creados);

    const sinNada = await TurnoModel.countDocuments({ medico: medico._id, especialidad: null, practica: null });
    const soloEspecialidad = await TurnoModel.countDocuments({ medico: medico._id, especialidad: { $ne: null }, practica: null });
    const soloPractica = await TurnoModel.countDocuments({ medico: medico._id, practica: { $ne: null }, especialidad: null });
    const ambos = await TurnoModel.countDocuments({ medico: medico._id, especialidad: { $ne: null }, practica: { $ne: null } });
    console.log({ sinNada, soloEspecialidad, soloPractica, ambos });

    const token = jwt.sign(
      { idUsuario: userPaciente._id.toString(), nombreUsuario: 'juan_perez', rol: 'PACIENTE', pacienteId: paciente._id.toString(), medicoId: null },
      process.env.JWT_SECRET,
      { expiresIn: '15m' }
    );

    const response = await request(app)
      .get('/turnos/buscar')
      .set('Authorization', `Bearer ${token}`)
      .query({ page: 1, limit: 50 });

    console.log('status:', response.status);
    console.log('total:', response.body.total);
    const resumen = (response.body.turnos || []).map(t => ({
      especialidad: t.especialidad?.nombre || null,
      practica: t.practica?.nombre || null,
      cobertura: t.cobertura,
      monto: t.montoAPagar,
    }));
    console.log('resumen de turnos:', JSON.stringify(resumen.slice(0, 10), null, 2));

    const sinNadaEnBusqueda = resumen.filter(r => !r.especialidad && !r.practica);
    console.log('turnos sin especialidad ni practica en la busqueda:', sinNadaEnBusqueda.length);
  });
});
