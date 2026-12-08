import { jest } from '@jest/globals';
import {
  generarTurnosDisponibles,
  enviarNotificaciones,
} from '../../jobs/TurnoJob.js';
import {
  generarLotesHorario,
  fechasParaDia,
} from '../../domain/turnosyAgenda/Agenda.js';
import { medicoRepository } from '../../repositories/MedicoRepository.js';
import { turnoRepository } from '../../repositories/TurnoRepository.js';

afterEach(() => {
  jest.restoreAllMocks();
});

// ──────────────────────────────────────────────────────────────────────────────
// Mocks
// ──────────────────────────────────────────────────────────────────────────────

function crearTurnoRepoMock({ turnosFuturos = [], turnosMañana = [] } = {}) {
  return {
    findFuturosByMedicoAndEstado:     jest.spyOn(turnoRepository, 'findFuturosByMedicoAndEstado').mockResolvedValue(turnosFuturos),
    findTurnosDeManiana:              jest.spyOn(turnoRepository, 'findTurnosDeManiana').mockResolvedValue(turnosMañana),
    deleteFuturosDisponiblesByMedico: jest.spyOn(turnoRepository, 'deleteFuturosDisponiblesByMedico').mockResolvedValue(),
    deleteById:                       jest.spyOn(turnoRepository, 'deleteById').mockResolvedValue(),
    create:                           jest.spyOn(turnoRepository, 'create').mockImplementation(async (t) => t),
    save:                             jest.spyOn(turnoRepository, 'save').mockImplementation(async (t) => t),
    findOne:                          jest.spyOn(turnoRepository, 'findOne').mockResolvedValue(null),
    find:                             jest.spyOn(turnoRepository, 'find').mockResolvedValue([]),
  };
}

function crearMedicoRepoMock(medicos = []) {
  return {
    find:     jest.spyOn(medicoRepository, 'find').mockResolvedValue(medicos),
    findById: jest.spyOn(medicoRepository, 'findById').mockImplementation(async (id) => medicos.find((m) => m._id === id || m.id === id) || medicos[0]),
    findServiciosByMedicoId: jest.spyOn(medicoRepository, 'findServiciosByMedicoId').mockImplementation(async (id) => medicos.find((m) => m._id === id || m.id === id) || medicos[0]),
  };
}

function crearNotificacionServiceMock() {
  return {
    notificarRecordatorio: jest.fn(async () => {}),
  };
}

// ──────────────────────────────────────────────────────────────────────────────
// Fixtures
// ──────────────────────────────────────────────────────────────────────────────

const especialidad = { id: 'esp-1', nombre: 'Cardiología', duracionTurnoEnMins: 30, costoConsulta: 5000 };

function crearMedico(overrides = {}) {
  return {
    _id:            'med-1',
    id:             'med-1',
    nombre:         'Gomez',
    disponibilidades: [{ diaSemana: 'LUNES', horaDesde: '09:00', horaHasta: '10:00', sede: { id: 'sede-1', nombre: 'Sede Centro' } }],
    especialidades: [especialidad],
    practicas:      [],
    ...overrides,
  };
}

function crearTurno(estado = 'RESERVADO') {
  return {
    id:       'turno-1',
    estado,
    medico:   { id: 'med-1', nombre: 'Gomez' },
    paciente: { id: 'pac-1', nombre: 'Juan Pérez' },
    fechaHora: new Date(Date.now() + 24 * 60 * 60 * 1000),
  };
}

// ──────────────────────────────────────────────────────────────────────────────
// Tests: helpers
// ──────────────────────────────────────────────────────────────────────────────

describe('generarLotesHorario', () => {
  test('genera slots cada 30 minutos entre 09:00 y 11:00', () => {
    const fecha = new Date();
    const slots = generarLotesHorario(fecha, '09:00', '11:00', 30);
    expect(slots).toHaveLength(4); // 09:00, 09:30, 10:00, 10:30
  });

  test('genera slots cada 60 minutos entre 08:00 y 12:00', () => {
    const fecha = new Date();
    const slots = generarLotesHorario(fecha, '08:00', '12:00', 60);
    expect(slots).toHaveLength(4); // 08:00, 09:00, 10:00, 11:00
  });

  test('retorna array vacío si horaDesde >= horaHasta', () => {
    const fecha = new Date();
    const slots = generarLotesHorario(fecha, '12:00', '09:00', 30);
    expect(slots).toHaveLength(0);
  });

  test('los slots son instancias de Date', () => {
    const fecha = new Date();
    const slots = generarLotesHorario(fecha, '09:00', '10:00', 30);
    slots.forEach((s) => expect(s).toBeInstanceOf(Date));
  });
});

describe('fechasParaDia', () => {
  test('retorna solo fechas del día pedido', () => {
    const fechas = fechasParaDia('LUNES', 2);
    fechas.forEach((f) => expect(f.getDay()).toBe(1)); // 1 = lunes
  });

  test('retorna al menos 1 fecha por semana pedida', () => {
    const fechas = fechasParaDia('MARTES', 4);
    expect(fechas.length).toBeGreaterThanOrEqual(3);
    expect(fechas.length).toBeLessThanOrEqual(4);
  });

  test('no retorna fechas pasadas', () => {
    const hoy   = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fechas = fechasParaDia('MIERCOLES', 2);
    fechas.forEach((f) => expect(f >= hoy).toBe(true));
  });
});

// ──────────────────────────────────────────────────────────────────────────────
// Tests: generarTurnosDisponibles
// ──────────────────────────────────────────────────────────────────────────────

describe('generarTurnosDisponibles', () => {
  test('no hace nada si no hay médicos', async () => {
    const medicoRepo = crearMedicoRepoMock([]);
    const turnoRepo  = crearTurnoRepoMock();

    const resultado = await generarTurnosDisponibles(medicoRepo);

    expect(resultado.creados).toBe(0);
    expect(turnoRepo.create).not.toHaveBeenCalled();
  });

  test('elimina turnos disponibles futuros antes de recrear', async () => {
    const turnoExistente = { id: 'turno-viejo' };
    const medicoRepo = crearMedicoRepoMock([crearMedico()]);
    const turnoRepo  = crearTurnoRepoMock({ turnosFuturos: [turnoExistente] });

    await generarTurnosDisponibles(medicoRepo);

    expect(turnoRepo.deleteFuturosDisponiblesByMedico).toHaveBeenCalledWith('med-1');
    expect(turnoRepo.deleteFuturosDisponiblesByMedico).toHaveBeenCalledTimes(1);
  });

  test('crea turnos para cada slot del médico', async () => {
    const medicoRepo = crearMedicoRepoMock([crearMedico()]);
    const turnoRepo  = crearTurnoRepoMock();

    const resultado = await generarTurnosDisponibles(medicoRepo);

    expect(turnoRepo.create).toHaveBeenCalled();
    expect(resultado.creados).toBeGreaterThan(0);
  });

  test('no crea turnos si el médico no tiene disponibilidades', async () => {
    const medico     = crearMedico({ disponibilidades: [] });
    const medicoRepo = crearMedicoRepoMock([medico]);
    const turnoRepo  = crearTurnoRepoMock();

    const resultado = await generarTurnosDisponibles(medicoRepo);

    expect(turnoRepo.create).not.toHaveBeenCalled();
    expect(resultado.creados).toBe(0);
  });

  test('los turnos guardados tienen medico, fechaHora y sede', async () => {
    const medicoRepo = crearMedicoRepoMock([crearMedico()]);
    const turnoRepo  = crearTurnoRepoMock();

    await generarTurnosDisponibles(medicoRepo);

    const turnoGuardado = turnoRepo.create.mock.calls[0][0];
    expect(turnoGuardado).toHaveProperty('medico');
    expect(turnoGuardado).toHaveProperty('fechaHora');
    expect(turnoGuardado).toHaveProperty('sede');
  });
});

// ──────────────────────────────────────────────────────────────────────────────
// Tests: enviarNotificaciones
// ──────────────────────────────────────────────────────────────────────────────

describe('enviarNotificaciones', () => {
  test('no envía nada si no hay turnos mañana', async () => {
    const turnoRepo  = crearTurnoRepoMock({ turnosMañana: [] });
    const notifService = crearNotificacionServiceMock();

    const resultado = await enviarNotificaciones(turnoRepo, notifService);

    expect(notifService.notificarRecordatorio).not.toHaveBeenCalled();
    expect(resultado.enviados).toBe(0);
  });

  test('envía recordatorio solo a turnos RESERVADO y CONFIRMADO', async () => {
    const turnos = [
      crearTurno('RESERVADO'),
      crearTurno('CONFIRMADO'),
      crearTurno('CANCELADO'),
      crearTurno('DISPONIBLE'),
    ];
    const turnoRepo    = crearTurnoRepoMock({ turnosMañana: turnos });
    const notifService = crearNotificacionServiceMock();

    const resultado = await enviarNotificaciones(turnoRepo, notifService);

    expect(notifService.notificarRecordatorio).toHaveBeenCalledTimes(2);
    expect(resultado.enviados).toBe(4); // 2 turnos × 2 notifs cada uno
  });

  test('continúa aunque un recordatorio falle', async () => {
  // Silencia el console.error esperado
  jest.spyOn(console, 'error').mockImplementation(() => {});

  const turnos = [crearTurno('RESERVADO'), crearTurno('CONFIRMADO')];
  const turnoRepo    = crearTurnoRepoMock({ turnosMañana: turnos });
  const notifService = crearNotificacionServiceMock();

  notifService.notificarRecordatorio
    .mockRejectedValueOnce(new Error('Fallo de red'))
    .mockResolvedValueOnce();

  const resultado = await enviarNotificaciones(turnoRepo, notifService);

  expect(notifService.notificarRecordatorio).toHaveBeenCalledTimes(2);
  expect(resultado.enviados).toBe(2);

  console.error.mockRestore();
});
});