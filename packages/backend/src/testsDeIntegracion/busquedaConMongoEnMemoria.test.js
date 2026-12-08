import { jest } from "@jest/globals";
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

import { turnoService } from '../services/turnoService'; // Singleton
import { PacienteModel } from '../models/PacienteModel';
import { PlanModel } from '../models/PlanModel';
import { TurnoModel } from '../models/TurnoModel';
import { MedicoModel } from '../models/MedicoModel';
import { PracticaModel } from '../models/PracticaModel';
import { EspecialidadModel } from '../models/EspecialidadModel';

describe('TurnoService - buscarTurnos (Test de Integración Completo)', () => {
  let mongoServer;

  beforeAll(async () => {
    // 1. Levantamos la base de datos en memoria
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  });

  afterAll(async () => {
    // 2. Apagamos y limpiamos al terminar la suite
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
    await mongoServer.stop();
  });

  afterEach(async () => {
    // 3. Limpiamos las colecciones entre cada test individual (`test`)
    const collections = mongoose.connection.collections;
    for (const key in collections) {
      await collections[key].deleteMany({});
    }
  });

  test('debería integrar toda la base de datos y calcular los montos a pagar usando el porcentaje del schema', async () => {
    // ==========================================
    // A. PREPARACIÓN DE DATOS (SEEDING)
    // ==========================================

    const especialidad = await EspecialidadModel.create({
      nombre: 'Dermatología',
      duracionTurnoEnMins: 30,
      costoConsulta: 2000
    });

    const practica = await PracticaModel.create({
      codigo: 'DERM-01',
      nombre: 'Biopsia de piel',
      duracionTurnoEnMins: 45,
      costo: 5000
    });

    // Creamos el plan incluyendo el nuevo campo "porcentaje" real en la DB
    const plan = await PlanModel.create({
      nombre: 'Plan Premium',
      coberturasEspecialidad: [{
        especialidad: especialidad._id,
        nivel: 'PARCIAL',
        porcentaje: 0.5 // El paciente paga el 50%
      }],
      coberturasPractica: [{
        practica: practica._id,
        nivel: 'PARCIAL',
        porcentaje: 0.2 // El paciente paga el 20%
      }]
    });

    const paciente = await PacienteModel.create({
      usuario: new mongoose.Types.ObjectId(), // Fake ID
      dni: '12345678',
      nombre: 'Lionel Messi',
      plan: plan._id
    });

    const medico = await MedicoModel.create({
      usuario: new mongoose.Types.ObjectId(), // Fake ID
      matricula: 'MN-9999',
      nombre: 'Dr. House',
      especialidades: [especialidad._id],
      practicas: [practica._id]
    });

    // Creamos el Turno en estado DISPONIBLE
    const fechaFutura = new Date();
    fechaFutura.setDate(fechaFutura.getDate() + 5);
    fechaFutura.setHours(15, 0, 0, 0);

    const turno = await TurnoModel.create({
      medico: medico._id,
      sede: new mongoose.Types.ObjectId(), // Fake ID
      fechaHora: fechaFutura,
      practica: practica._id,
      especialidad: especialidad._id, // NUEVO: Asociamos la especialidad directamente al turno
      estado: 'DISPONIBLE'
    });

    // ==========================================
    // B. EJECUCIÓN DEL SERVICIO
    // ==========================================
    const result = await turnoService.buscarTurnos({ pacienteId: paciente._id.toString() });

    // ==========================================
    // C. VALIDACIONES (ASSERTS)
    // ==========================================
    expect(result.total).toBe(1);
    expect(result.turnos.length).toBe(1);

    const turnoProcesado = result.turnos[0];

    // Chequeamos que el framework haya traído y anidado los datos
    expect(turnoProcesado.medico.nombre).toBe('Dr. House');
    expect(turnoProcesado.practica.nombre).toBe('Biopsia de piel');

    // Verificamos que la especialidad se haya resuelto correctamente
    expect(turnoProcesado.especialidad.nombre).toBe('Dermatología');

    // Verificamos la matemática usando los porcentajes reales guardados:
    // Costo Práctica (5000) * porcentaje (0.2) = 1000
    // Costo Especialidad (2000) * porcentaje (0.5) = 1000
    // Total = 2000
    expect(turnoProcesado.montoAPagar).toBe(2000);

    // Verificamos la estructura del DTO retornado por dtoResultadoBusqueda()
    expect(turnoProcesado.turnoId).toBe(turno._id.toString());
    expect(turnoProcesado.estado).toBe('DISPONIBLE');
    expect(new Date(turnoProcesado.fecha).toISOString()).toBe(fechaFutura.toISOString());
  });

  test('debería manejar el error si el paciente no existe', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();

    // Al no haber insertado ningún paciente, esto debería fallar en el service
    await expect(turnoService.buscarTurnos({ pacienteId: fakeId }))
      .rejects
      .toThrow(`No existe paciente con id ${fakeId}`);
  });
});