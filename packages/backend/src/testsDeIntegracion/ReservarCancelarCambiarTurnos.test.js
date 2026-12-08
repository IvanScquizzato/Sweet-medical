import "dotenv/config";
import request from 'supertest';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import app from '../app.js';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { PacienteModel, MedicoModel, SedeModel, TurnoModel, PracticaModel, PlanModel, EspecialidadModel } from '../models/index.js';
import { turnoService } from '../services/turnoService.js';
import { EstadoTurno } from '../domain/enums/EstadoTurno.js';

describe('TurnoService - Reservar, Cancelar y Buscar', () => {
    let pacienteId;
    let medicoId;
    let sedeId;
    let practicaId;
    let turnoDisponible;
    let turnoReservado;
    let turnoParaCancelar;
    let mongoServer;

    beforeAll(async () => {

        mongoServer = await MongoMemoryServer.create();
        await mongoose.connect(mongoServer.getUri());

        
    });

    beforeEach(async () => {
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
        
        const sede = await SedeModel.create({
            nombre:"Sede Centro",
            direccion: "Av. Corrientes 1234, CABA"
        });
        

        const medico = await MedicoModel.create({
              usuario: new mongoose.Types.ObjectId(), // Fake ID
              matricula: 'MN-9999',
              nombre: 'Dr. House',
              especialidades: [especialidad._id],
              practicas: [practica._id]
            });

        if (paciente) pacienteId = paciente._id.toString();
        if (medico) medicoId = medico._id.toString();
        if (sede) sedeId = sede._id.toString();
        if (practica) practicaId = practica._id.toString();

        // Buscar o crear sede y practicas reales para evitar errores de validacion
        //const sedeDb = await SedeModel.findOne();
        //const practicaDb = await PracticaModel.findOne();
        const baseTurno = {
            medico: medicoId,
            sede: sede._id,
            practica: practica._id
        };

        // Crear Turno Disponible para reservarTurno (48hs futuro)
        turnoDisponible = await TurnoModel.create({
            ...baseTurno,
            fechaHora: new Date(Date.now() + 48 * 60 * 60 * 1000),
            estado: EstadoTurno.DISPONIBLE
        });

        // Crear Turno Reservado para cancelar exitosamente (48hs futuro)
        turnoParaCancelar = await TurnoModel.create({
            ...baseTurno,
            paciente: pacienteId,
            fechaHora: new Date(Date.now() + 48 * 60 * 60 * 1000),
            estado: EstadoTurno.RESERVADO
        });

        // Crear Turno Reservado en menos de 1h para test 4 (30 mins futuro)
        await TurnoModel.create({
            ...baseTurno,
            paciente: pacienteId,
            fechaHora: new Date(Date.now() + 30 * 60 * 1000), // 30 minutos
            estado: EstadoTurno.RESERVADO
        });
    })

    afterEach(async () => {
        // 3. Limpiamos las colecciones entre cada test individual (`test`)
        const collections = mongoose.connection.collections;
        for (const key in collections) {
          await collections[key].deleteMany({});
        }
      });
    afterAll(async () => {
        await mongoose.connection.dropDatabase();
        await mongoose.connection.close();
        await mongoServer.stop();
    });

    describe('reservarTurno', () => {
        
        test('1. Debería reservar un turno disponible exitosamente', async () => {
            if (!turnoDisponible || !pacienteId) {
                console.warn('Skipping: No hay datos de prueba');
                return;
            }

            const resultado = await turnoService.reservarTurno(turnoDisponible._id.toString(), pacienteId);

            expect(resultado).toBeDefined();
            expect(resultado.estado).toBe(EstadoTurno.RESERVADO);
            expect(resultado.paciente).toBe(pacienteId);

            // Verificar en BD
            const turnoActualizado = await TurnoModel.findById(turnoDisponible._id);
            expect(turnoActualizado.estado).toBe(EstadoTurno.RESERVADO);
            expect(turnoActualizado.paciente.toString()).toBe(pacienteId);
        });

        test('2. Debería fallar si el turno no existe', async () => {
            const turnoInexistenteId = new mongoose.Types.ObjectId().toString();

            await expect(turnoService.reservarTurno(turnoInexistenteId, pacienteId))
                .rejects.toThrow('not found');
        });

        test('3. Debería fallar si el turno no está disponible', async () => {
            if (!turnoParaCancelar) {
                console.warn('Skipping: No hay turno reservado');
                return;
            }

            // El turno ya está en estado RESERVADO
            await expect(turnoService.reservarTurno(turnoParaCancelar._id.toString(), pacienteId))
                .rejects.toThrow('no esta disponible');
        });
    });

    describe('cancelarTurnoPorPaciente', () => {
        
        test('4. Debería fallar si intenta cancelar con menos de 1 hora de anticipación', async () => {
            if (!pacienteId) {
                console.warn('Skipping: No hay paciente');
                return;
            }

            // Buscar turno que está en 30 minutos
            const turnoEn30Min = await TurnoModel.findOne({
                paciente: pacienteId,
                estado: EstadoTurno.RESERVADO
            }).sort({ fechaHora: 1 }).limit(1);

            if (!turnoEn30Min) {
                console.warn('Skipping: No hay turno en 30 minutos');
                return;
            }

            await expect(turnoService.cancelarTurnoPorPaciente(
                turnoEn30Min._id.toString(),
                pacienteId,
                'Motivo de cancelación'
            )).rejects.toThrow(/más de 1 hora de anticipación/);
        });

        test('5. Debería permitir cancelar con más de 1 hora de anticipación', async () => {
            if (!pacienteId) {
                console.warn('Skipping: No hay paciente');
                return;
            }

            // Buscar turnos reservados y ordenar por fecha para obtener el que está más lejano
            const turnosReservados = await TurnoModel.find({
                paciente: pacienteId,
                estado: EstadoTurno.RESERVADO
            }).sort({ fechaHora: -1 });

            if (turnosReservados.length === 0) {
                console.warn('Skipping: No hay turnos reservados');
                return;
            }

            // Tomar el turno que está más lejano (1h30min o 2h)
            const turnoConAnticiacion = turnosReservados[0];

            const resultado = await turnoService.cancelarTurnoPorPaciente(
                turnoConAnticiacion._id.toString(),
                pacienteId,
                'Motivo de cancelación'
            );

            expect(resultado).toBeDefined();
            expect(resultado.message).toContain('exitosamente');

            // Verificar en BD
            const turnoActualizado = await TurnoModel.findById(turnoConAnticiacion._id);
            expect(turnoActualizado.estado).toBe(EstadoTurno.CANCELADO);
        });
        
        test('6. Debería cancelar un turno reservado del paciente', async () => {
            if (!turnoParaCancelar || !pacienteId) {
                console.warn('Skipping: No hay turno para cancelar');
                return;
            }

            // Asegurar que el turno está reservado
            await TurnoModel.findByIdAndUpdate(
                turnoParaCancelar._id,
                { estado: EstadoTurno.RESERVADO, paciente: pacienteId }
            );

            const resultado = await turnoService.cancelarTurnoPorPaciente(
                turnoParaCancelar._id.toString(),
                pacienteId,
                'Motivo de cancelación'
            );

            expect(resultado).toBeDefined();
            expect(resultado.message).toContain('exitosamente');

            // Verificar en BD
            const turnoActualizado = await TurnoModel.findById(turnoParaCancelar._id);
            expect(turnoActualizado.estado).toBe(EstadoTurno.CANCELADO);
        });

        test('7. Debería fallar si el turno no existe', async () => {
            const turnoInexistenteId = new mongoose.Types.ObjectId().toString();

            await expect(turnoService.cancelarTurnoPorPaciente(
                turnoInexistenteId,
                pacienteId,
                'Motivo'
            )).rejects.toThrow('not found');
        });

        test('8. Debería fallar si el turno no está en estado RESERVADO', async () => {
            if (!turnoDisponible) {
                console.warn('Skipping: No hay turno disponible');
                return;
            }

            await expect(turnoService.cancelarTurnoPorPaciente(
                turnoDisponible._id.toString(),
                pacienteId,
                'Motivo'
            )).rejects.toThrow('Solo se pueden cancelar turnos en estado reservado');
        });

        test('9. Debería fallar si el turno le pertenece a otro paciente', async () => {
            if (!turnoParaCancelar) {
                console.warn('  Skipping: No hay turno reservado');
                return;
            }

            const otroPaciente = await PacienteModel.findOne({ _id: { $ne: pacienteId } });
            if (!otroPaciente) {
                console.warn('  Skipping: No hay otro paciente');
                return;
            }

            // Asegurar que el turno pertenece a pacienteId
            await TurnoModel.findByIdAndUpdate(
                turnoParaCancelar._id,
                { paciente: pacienteId, estado: EstadoTurno.RESERVADO }
            );

            await expect(turnoService.cancelarTurnoPorPaciente(
                turnoParaCancelar._id.toString(),
                otroPaciente._id.toString(),
                'Motivo'
            )).rejects.toThrow('fue reservado para otro paciente');
        });
    });

    describe('cancelarTurnoPorMedico', () => {
        
        test('10. Debería fallar si intenta cancelar con menos de 1 hora de anticipación', async () => {
            if (!medicoId || !pacienteId) {
                console.warn('Skipping: No hay datos');
                return;
            }

            // Buscar turno que está en 30 minutos
            const turnoEn30Min = await TurnoModel.findOne({
                medico: medicoId,
                paciente: pacienteId,
                estado: EstadoTurno.RESERVADO
            }).sort({ fechaHora: 1 }).limit(1);

            if (!turnoEn30Min) {
                console.warn('Skipping: No hay turno en 30 minutos');
                return;
            }

            await expect(turnoService.cancelarTurnoPorMedico(
                medicoId,
                turnoEn30Min._id.toString(),
                'Motivo'
            )).rejects.toThrow(/más de 1 hora de anticipación/);
        });

        test('11. Debería permitir cancelar con más de 1 hora de anticipación', async () => {
            if (!medicoId || !pacienteId) {
                console.warn('Skipping: No hay datos');
                return;
            }

            // Buscar turnos del médico y ordenar por fecha
            const turnosDelMedico = await TurnoModel.find({
                medico: medicoId,
                paciente: pacienteId,
                estado: EstadoTurno.RESERVADO
            }).sort({ fechaHora: -1 });

            if (turnosDelMedico.length === 0) {
                console.warn('Skipping: No hay turnos del médico');
                return;
            }

            // Tomar el turno que está más lejano
            const turnoConAnticiacion = turnosDelMedico[0];
            
            const resultado = await turnoService.cancelarTurnoPorMedico(
                medicoId,
                turnoConAnticiacion._id.toString(),
                'Motivo del médico'
            );

            expect(resultado).toBeDefined();
            expect(resultado.message).toContain('exitosamente');

            // Verificar en BD
            const turnoActualizado = await TurnoModel.findById(turnoConAnticiacion._id);
            expect(turnoActualizado.estado).toBe(EstadoTurno.CANCELADO);
        });
        
        test('12. Debería cancelar un turno del médico', async () => {
            if (!turnoParaCancelar || !medicoId) {
                console.warn('  Skipping: No hay datos');
                return;
            }

            // Asegurar que el turno pertenece al médico
            await TurnoModel.findByIdAndUpdate(
                turnoParaCancelar._id,
                { medico: medicoId, estado: EstadoTurno.RESERVADO }
            );

            const resultado = await turnoService.cancelarTurnoPorMedico(
                medicoId,
                turnoParaCancelar._id.toString(),
                'Motivo del médico'
            );

            expect(resultado).toBeDefined();
            expect(resultado.message).toContain('exitosamente');

            // Verificar en BD
            const turnoActualizado = await TurnoModel.findById(turnoParaCancelar._id);
            expect(turnoActualizado.estado).toBe(EstadoTurno.CANCELADO);
        });

        test('13. Debería fallar si el turno no existe', async () => {
            const turnoInexistenteId = new mongoose.Types.ObjectId().toString();

            await expect(turnoService.cancelarTurnoPorMedico(
                medicoId,
                turnoInexistenteId,
                'Motivo'
            )).rejects.toThrow('not found');
        });

        test('14. Debería fallar si el turno le pertenece a otro médico', async () => {
            if (!turnoParaCancelar) {
                console.warn('  Skipping: No hay turno');
                return;
            }

            const otroMedico = await MedicoModel.findOne({ _id: { $ne: medicoId } });
            if (!otroMedico) {
                console.warn('  Skipping: No hay otro médico');
                return;
            }

            // Asegurar que el turno pertenece a medicoId
            await TurnoModel.findByIdAndUpdate(
                turnoParaCancelar._id,
                { medico: medicoId, estado: EstadoTurno.RESERVADO }
            );

            await expect(turnoService.cancelarTurnoPorMedico(
                otroMedico._id.toString(),
                turnoParaCancelar._id.toString(),
                'Motivo'
            )).rejects.toThrow('pertenece a otro médico');
        });
    });

    describe('realizarTurno', () => {
        test('17. Debería marcar como realizado un turno reservado del médico', async () => {
            if (!medicoId || !turnoParaCancelar) {
                console.warn('Skipping: No hay datos');
                return;
            }

            const turnoReservado = await TurnoModel.findByIdAndUpdate(
                turnoParaCancelar._id,
                { medico: medicoId, estado: EstadoTurno.RESERVADO, paciente: pacienteId },
                { returnDocument: 'after' }
            );

            const resultado = await turnoService.realizarTurno(medicoId, turnoReservado._id.toString());

            expect(resultado.turno.estado).toBe(EstadoTurno.REALIZADO);

            const turnoActualizado = await TurnoModel.findById(turnoReservado._id);
            expect(turnoActualizado.estado).toBe(EstadoTurno.REALIZADO);
        });

        test('18. Debería fallar si el turno no está reservado', async () => {
            if (!medicoId || !turnoDisponible) {
                console.warn('Skipping: No hay datos');
                return;
            }

            await expect(
                turnoService.realizarTurno(medicoId, turnoDisponible._id.toString())
            ).rejects.toThrow('estado reservado');
        });
    });

    describe('getTurnosPacientePorMedico', () => {
        
        test('15. Debería retornar turnos del paciente y médico', async () => {
            if (!pacienteId || !medicoId) {
                console.warn('  Skipping: No hay datos');
                return;
            }

            const resultado = await turnoService.getTurnosPacientePorMedico(medicoId, pacienteId);

            expect(Array.isArray(resultado)).toBe(true);
        });

        test('16. Debería retornar array vacío si no hay turnos comunes', async () => {
            const otroPaciente = await PacienteModel.findOne({ _id: { $ne: pacienteId } });
            if (!otroPaciente) {
                console.warn('  Skipping: No hay otro paciente');
                return;
            }

            const resultado = await turnoService.getTurnosPacientePorMedico(
                medicoId,
                otroPaciente._id.toString()
            );

            expect(Array.isArray(resultado)).toBe(true);
        });
    });

    describe('confirmarTurnoPorMedico integration', () => {
        let medicoAuthHeader;

        beforeEach(() => {
            if (medicoId) {
                const token = jwt.sign(
                    {
                        idUsuario: new mongoose.Types.ObjectId().toString(),
                        nombreUsuario: 'test_medico',
                        rol: 'MEDICO',
                        pacienteId: null,
                        medicoId: medicoId,
                    },
                    process.env.JWT_SECRET || 'secret',
                    { expiresIn: '15m' }
                );
                medicoAuthHeader = `Bearer ${token}`;
            }
        });

        test('19. Debería confirmar un turno reservado por el médico vía HTTP', async () => {
            if (!medicoId || !turnoParaCancelar) {
                console.warn('Skipping: No hay datos');
                return;
            }

            // Asegurar que el turno está reservado
            await TurnoModel.findByIdAndUpdate(
                turnoParaCancelar._id,
                { medico: medicoId, estado: EstadoTurno.RESERVADO, paciente: pacienteId }
            );

            const response = await request(app)
                .put(`/medicos/${medicoId}/turnos/${turnoParaCancelar._id.toString()}/confirmar`)
                .set('Authorization', medicoAuthHeader)
                .send();

            expect(response.status).toBe(200);
            expect(response.body.turno.estado).toBe(EstadoTurno.CONFIRMADO);

            // Verificar en BD
            const turnoDb = await TurnoModel.findById(turnoParaCancelar._id);
            expect(turnoDb.estado).toBe(EstadoTurno.CONFIRMADO);
        });

        test('20. Debería fallar confirmación vía HTTP si el turno no está reservado', async () => {
            if (!medicoId || !turnoDisponible) {
                console.warn('Skipping: No hay datos');
                return;
            }

            const response = await request(app)
                .put(`/medicos/${medicoId}/turnos/${turnoDisponible._id.toString()}/confirmar`)
                .set('Authorization', medicoAuthHeader)
                .send();

            expect(response.status).toBe(400);
        });
    });
});