import { jest } from '@jest/globals';
import { turnoService } from '../turnoService.js';
import { turnoRepository } from '../../repositories/TurnoRepository.js';
import { pacienteRepository } from '../../repositories/PacienteRepository.js';
import { planRepository } from '../../repositories/PlanRepository.js';
import { notificacionService } from '../notificacionService.js';
import { EstadoTurno } from '../../domain/enums/EstadoTurno.js';
import { propuestaRepository } from '../../repositories/PropuestaRepository.js';
import { PropuestaEstado } from '../../domain/enums/PropuestaEstado.js';

describe('TurnoService - Maquina de Estados', () => {

  const userPaciente = { idUsuario: 'usuario-1', rol: 'PACIENTE', pacienteId: 'paciente-1', medicoId: null };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('reservarTurno', () => {
    it('deberia reservar un turno disponible', async () => {
      const turnoMock = {
        id: '123',
        estado: EstadoTurno.DISPONIBLE,
        actualizarEstado: jest.fn(),
        paciente: null
      };

      jest.spyOn(turnoService, 'encontrarTurno').mockResolvedValue(turnoMock);
      jest.spyOn(turnoRepository, 'update').mockResolvedValue(turnoMock);
      jest.spyOn(turnoRepository, 'find').mockResolvedValue([]);
      jest.spyOn(turnoRepository, 'delete').mockResolvedValue(true);
      jest.spyOn(turnoRepository, 'findByIdWithActores').mockResolvedValue(turnoMock);
      jest.spyOn(pacienteRepository, 'findById').mockResolvedValue({ id: 'paciente-1', plan: 'plan-1' });
      jest.spyOn(planRepository, 'findById').mockResolvedValue({});
      jest.spyOn(notificacionService, 'notificarReserva').mockResolvedValue();

      const resultado = await turnoService.reservarTurno('123', 'paciente-1');

      expect(turnoMock.actualizarEstado).toHaveBeenCalledWith(EstadoTurno.RESERVADO, 'paciente-1', expect.any(String));
      expect(turnoMock.paciente).toBe('paciente-1');
      expect(turnoRepository.update).toHaveBeenCalled();
      expect(notificacionService.notificarReserva).toHaveBeenCalledWith(turnoMock);
      expect(resultado.estado).toBe('RESERVADO');
    });
  });

  describe('cancelarTurnoPorPaciente', () => {
    it('deberia cancelar un turno reservado por el paciente con mas de 1 hora de anticipacion', async () => {
      const turnoMock = {
        id: '123',
        estado: EstadoTurno.RESERVADO,
        paciente: { toString: () => 'paciente-1' },
        fechaHora: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 horas adelante
        actualizarEstado: jest.fn()
      };

      jest.spyOn(turnoRepository, 'findByIdWithActores').mockResolvedValue(turnoMock);
      jest.spyOn(turnoRepository, 'update').mockResolvedValue(turnoMock);
      jest.spyOn(notificacionService, 'notificarCancelacion').mockResolvedValue();

      const resultado = await turnoService.cancelarTurnoPorPaciente('123', 'paciente-1', 'motivo x');

      expect(turnoMock.actualizarEstado).toHaveBeenCalledWith(EstadoTurno.CANCELADO, 'paciente-1', expect.any(String));
      expect(turnoRepository.update).toHaveBeenCalled();
      expect(notificacionService.notificarCancelacion).toHaveBeenCalledWith(turnoMock, 'PACIENTE', 'motivo x');
      expect(resultado.message).toBe('Turno cancelado exitosamente');
    });
  });

  describe('generarPropuestaCambioFecha', () => {
    it('deberia generar una propuesta de cambio de fecha exitosamente', async () => {
      const turnoMock = {
        id: '123',
        medico: 'medico-1',
        paciente: 'paciente-1'
      };

      jest.spyOn(turnoService, 'encontrarTurno').mockResolvedValue(turnoMock);
      jest.spyOn(turnoRepository, 'findByIdWithActores').mockResolvedValue({ usuarioIdMedico: 'usuario-medico-1', usuarioIdPaciente: 'usuario-paciente-1' });
      jest.spyOn(propuestaRepository, 'findPendienteByTurnoId').mockResolvedValue(null);
      jest.spyOn(propuestaRepository, 'create').mockResolvedValue({});
      jest.spyOn(notificacionService, 'crearNotificacion').mockResolvedValue();

      const resultado = await turnoService.generarPropuestaCambioFecha('123', '2026-06-15T10:00:00Z', userPaciente, 'motivo cambio');

      expect(propuestaRepository.create).toHaveBeenCalled();
      expect(notificacionService.crearNotificacion).toHaveBeenCalled();
      expect(resultado.message).toBe('Propuesta de cambio de fecha enviada');
    });

    it('deberia lanzar un error si ya existe una propuesta pendiente', async () => {
      const turnoMock = { id: '123', medico: 'medico-1', paciente: 'paciente-1' };
      jest.spyOn(turnoService, 'encontrarTurno').mockResolvedValue(turnoMock);
      jest.spyOn(propuestaRepository, 'findPendienteByTurnoId').mockResolvedValue({ id: 'prop-1' });

      await expect(turnoService.generarPropuestaCambioFecha('123', '2026-06-15', userPaciente, 'motivo'))
        .rejects.toThrow("Ya existe una propuesta de cambio de fecha pendiente para este turno");
    });

    it('deberia lanzar 403 si el usuario no participa del turno', async () => {
      const turnoMock = { id: '123', medico: 'medico-1', paciente: 'otro-paciente' };
      jest.spyOn(turnoService, 'encontrarTurno').mockResolvedValue(turnoMock);

      await expect(turnoService.generarPropuestaCambioFecha('123', '2026-06-15', userPaciente, 'motivo'))
        .rejects.toThrow('No participa del turno');
    });
  });

  describe('confirmarCambioFecha', () => {
    it('deberia confirmar la propuesta, cambiar las fechas del turno y ponerlo CONFIRMADO', async () => {
      const fechaOriginal = new Date('2026-06-10T09:00:00.000Z');
      const fechaFinOriginal = new Date('2026-06-10T09:30:00.000Z'); // 30 min
      const fechaNueva = new Date('2026-06-12T10:00:00.000Z');

      const turnoMock = {
        id: '123',
        medico: 'medico-1',
        paciente: 'paciente-1',
        fechaHora: fechaOriginal,
        fechaHoraFin: fechaFinOriginal,
        actualizarEstado: jest.fn()
      };

      const propuestaMock = {
        _id: 'prop-1',
        turnoId: '123',
        fechaHora: fechaNueva,
        estado: PropuestaEstado.PENDIENTE
      };

      jest.spyOn(turnoService, 'encontrarTurno').mockResolvedValue(turnoMock);
      jest.spyOn(turnoRepository, 'findByIdWithActores').mockResolvedValue({ usuarioIdMedico: 'usuario-medico-1', usuarioIdPaciente: 'usuario-paciente-1' });
      jest.spyOn(propuestaRepository, 'findPendienteByTurnoId').mockResolvedValue(propuestaMock);
      jest.spyOn(propuestaRepository, 'update').mockResolvedValue({});
      jest.spyOn(turnoRepository, 'update').mockResolvedValue({});
      jest.spyOn(notificacionService, 'crearNotificacion').mockResolvedValue();

      const resultado = await turnoService.confirmarCambioFecha('123', userPaciente);

      expect(propuestaMock.estado).toBe(PropuestaEstado.ACEPTADA);
      expect(propuestaRepository.update).toHaveBeenCalledWith('prop-1', propuestaMock);
      expect(turnoMock.fechaHora).toEqual(fechaNueva);
      expect(turnoMock.fechaHoraFin).toEqual(new Date('2026-06-12T10:30:00.000Z')); // mantiene la duración de 30 mins
      expect(turnoMock.actualizarEstado).toHaveBeenCalledWith(EstadoTurno.CONFIRMADO, userPaciente.idUsuario, expect.any(String));
      expect(turnoRepository.update).toHaveBeenCalledWith('123', turnoMock);
      expect(resultado.message).toBe('Cambio de fecha confirmado');
    });

    it('deberia lanzar error si no hay propuesta pendiente', async () => {
      jest.spyOn(turnoService, 'encontrarTurno').mockResolvedValue({ id: '123', medico: 'medico-1', paciente: 'paciente-1' });
      jest.spyOn(propuestaRepository, 'findPendienteByTurnoId').mockResolvedValue(null);

      await expect(turnoService.confirmarCambioFecha('123', userPaciente))
        .rejects.toThrow("No hay propuesta de cambio de fecha pendiente para este turno");
    });
  });

  describe('rechazarCambioFecha', () => {
    it('deberia rechazar la propuesta, marcarla como RECHAZADA y notificar', async () => {
      const turnoMock = {
        id: '123',
        medico: 'medico-1',
        paciente: 'paciente-1'
      };

      const propuestaMock = {
        _id: 'prop-1',
        turnoId: '123',
        estado: PropuestaEstado.PENDIENTE
      };

      jest.spyOn(turnoService, 'encontrarTurno').mockResolvedValue(turnoMock);
      jest.spyOn(turnoRepository, 'findByIdWithActores').mockResolvedValue({ usuarioIdMedico: 'usuario-medico-1', usuarioIdPaciente: 'usuario-paciente-1' });
      jest.spyOn(propuestaRepository, 'findPendienteByTurnoId').mockResolvedValue(propuestaMock);
      jest.spyOn(propuestaRepository, 'update').mockResolvedValue({});
      jest.spyOn(notificacionService, 'crearNotificacion').mockResolvedValue();

      const resultado = await turnoService.rechazarCambioFecha('123', userPaciente, 'no puedo ir ese dia');

      expect(propuestaMock.estado).toBe(PropuestaEstado.RECHAZADA);
      expect(propuestaRepository.update).toHaveBeenCalledWith('prop-1', propuestaMock);
      expect(notificacionService.crearNotificacion).toHaveBeenCalled();
      expect(resultado.message).toBe('Cambio de fecha rechazado');
    });

    it('deberia lanzar error si no hay propuesta pendiente al rechazar', async () => {
      jest.spyOn(turnoService, 'encontrarTurno').mockResolvedValue({ id: '123', medico: 'medico-1', paciente: 'paciente-1' });
      jest.spyOn(propuestaRepository, 'findPendienteByTurnoId').mockResolvedValue(null);

      await expect(turnoService.rechazarCambioFecha('123', userPaciente, 'motivo'))
        .rejects.toThrow("No hay propuesta de cambio de fecha pendiente para este turno");
    });
  });

  describe('confirmarTurnoPorMedico', () => {
    it('deberia confirmar un turno reservado por el medico', async () => {
      const turnoMock = {
        id: '123',
        medico: 'medico-1',
        paciente: 'paciente-1',
        estado: EstadoTurno.RESERVADO,
        actualizarEstado: jest.fn()
      };

      jest.spyOn(turnoService, 'encontrarTurno').mockResolvedValue(turnoMock);
      jest.spyOn(turnoRepository, 'update').mockResolvedValue(turnoMock);
      jest.spyOn(turnoRepository, 'findByIdWithActores').mockResolvedValue(turnoMock);
      jest.spyOn(notificacionService, 'notificarConfirmacion').mockResolvedValue();

      const resultado = await turnoService.confirmarTurnoPorMedico('medico-1', '123');

      expect(turnoMock.actualizarEstado).toHaveBeenCalledWith(EstadoTurno.CONFIRMADO, 'medico-1', expect.any(String));
      expect(turnoRepository.update).toHaveBeenCalled();
      expect(notificacionService.notificarConfirmacion).toHaveBeenCalledWith(turnoMock);
      expect(resultado.turno.estado).toBe(EstadoTurno.CONFIRMADO);
    });

    it('deberia lanzar error si el turno no esta en estado RESERVADO', async () => {
      const turnoMock = {
        id: '123',
        medico: 'medico-1',
        paciente: 'paciente-1',
        estado: EstadoTurno.DISPONIBLE
      };

      jest.spyOn(turnoService, 'encontrarTurno').mockResolvedValue(turnoMock);

      await expect(turnoService.confirmarTurnoPorMedico('medico-1', '123'))
        .rejects.toThrow('Solo se pueden confirmar turnos en estado reservado');
    });

    it('deberia lanzar error si el turno pertenece a otro medico', async () => {
      const turnoMock = {
        id: '123',
        medico: 'medico-2',
        paciente: 'paciente-1',
        estado: EstadoTurno.RESERVADO
      };

      jest.spyOn(turnoService, 'encontrarTurno').mockResolvedValue(turnoMock);

      await expect(turnoService.confirmarTurnoPorMedico('medico-1', '123'))
        .rejects.toThrow('pertenece a otro médico');
    });
  });
});
