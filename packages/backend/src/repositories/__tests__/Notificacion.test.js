import { Notificacion }        from '../../domain/notificaciones/Notificacion.js';
import { EstadoTurno }         from '../../domain/enums/EstadoTurno.js';
import { FactoryNotificacion } from '../../domain/notificaciones/FactoryNotificacion.js';
import { NotificacionService } from '../../services/notificacionService.js';
import { jest } from '@jest/globals';

// ──────────────────────────────────────────────────────────────────────────────
// Fixtures
// ──────────────────────────────────────────────────────────────────────────────

const usuarioPaciente = { id: 'u-pac-1', nombreUsuario: 'juan.perez' };
const usuarioMedico   = { id: 'u-med-1', nombreUsuario: 'dr.gomez' };

const paciente = { id: 'pac-1', nombre: 'Juan Pérez', usuario: usuarioPaciente };
const medico   = { id: 'med-1', nombre: 'Gomez', matricula: 'MP12345', usuario: usuarioMedico };
const sede     = { id: 'sede-1', nombre: 'Sede Centro' };
const especialidad = { id: 'esp-1', nombre: 'Cardiología', duracionTurnoEnMins: 30 };


function crearTurno(estado = EstadoTurno.RESERVADO) {
  return {
    id: 'turno-1',
    estado,
    estadoTurno: estado,   // ← agregar esta línea
    medico,
    paciente,
    fechaHora: new Date(Date.now() + 2 * 60 * 60 * 1000),
    sede,
    especialidad,
    costo: 5000,
    historialEstados: [],
  };
}

// Mock del repositorio
function crearRepoMock() {
  const store = new Map();
  return {
    save:   jest.fn(async (n) => { store.set(n.id, n); return n; }),
    update: jest.fn(async (n) => { store.set(n.id, n); return n; }),
    findById: jest.fn(async (id) => store.get(id) || null),
    findByDestinatarioAndLeida: jest.fn(async (userId, leida) =>
      [...store.values()].filter(
        (n) => n.destinatario?.id === userId && n.leida === leida
      )
    ),
  };
}

// ──────────────────────────────────────────────────────────────────────────────
// Tests: Notificacion
// ──────────────────────────────────────────────────────────────────────────────

describe('Notificacion', () => {
  test('se crea con leida en false', () => {
    const n = new Notificacion(
      'id-1', usuarioPaciente, usuarioMedico, 'Hola',
      new Date(), null, false
    );
    expect(n.leida).toBe(false);
    expect(n.fechaHoraLeida).toBeNull();
  });

  test('marcarComoLeida actualiza leida y fechaHoraLeida', () => {
    const n = new Notificacion(
      'id-2', usuarioPaciente, usuarioMedico, 'Hola',
      new Date(), null, false
    );
    n.marcarComoLeida();
    expect(n.leida).toBe(true);
    expect(n.fechaHoraLeida).toBeDefined();
  });
});

// ──────────────────────────────────────────────────────────────────────────────
// Tests: FactoryNotificacion
// ──────────────────────────────────────────────────────────────────────────────

describe('FactoryNotificacion', () => {
  test('crearSegunEstadoTurno con RESERVADO genera notificación', () => {
    const factory = new FactoryNotificacion();
    const turno   = crearTurno(EstadoTurno.RESERVADO);
    factory.crearSegunEstadoTurno(turno);
    expect(factory.notificaciones).toHaveLength(1);
  });

  test('crearSegunEstadoTurno con CONFIRMADO genera notificación', () => {
    const factory = new FactoryNotificacion();
    const turno   = crearTurno(EstadoTurno.CONFIRMADO);
    factory.crearSegunEstadoTurno(turno);
    expect(factory.notificaciones).toHaveLength(1);
  });

test('crearSegunEstadoTurno con DISPONIBLE genera notificación', () => {
  const factory = new FactoryNotificacion();
  const turno   = crearTurno(EstadoTurno.DISPONIBLE);
  factory.crearSegunEstadoTurno(turno);
  expect(factory.notificaciones).toHaveLength(1);
});

  test('enviarTodas vacía la lista de notificaciones', () => {
    const factory = new FactoryNotificacion();
    const turno   = crearTurno(EstadoTurno.RESERVADO);
    factory.crearSegunEstadoTurno(turno);
    // Mockeamos send para no llamar a nada real
    factory.notificaciones.forEach(n => n.send = jest.fn());
    factory.enviarTodas();
    expect(factory.notificaciones).toHaveLength(0);
  });
});

// ──────────────────────────────────────────────────────────────────────────────
// Tests: NotificationService
// ──────────────────────────────────────────────────────────────────────────────
describe('NotificacionService', () => {
  let service;
  let repo;

  beforeEach(() => {
    repo = crearRepoMock();
    service = new NotificacionService(repo);
  });

  test('getNoLeidas retorna array', async () => {
    const resultado = await service.getNoLeidas('u-med-1');
    expect(Array.isArray(resultado)).toBe(true);
  });

  test('getLeidas retorna array', async () => {
    const resultado = await service.getLeidas('u-med-1');
    expect(Array.isArray(resultado)).toBe(true);
  });

  test('marcarComoLeida lanza error si no existe', async () => {
    await expect(
      service.marcarComoLeida('id-inexistente', 'u-med-1')
    ).rejects.toThrow('no encontrada');
  });
});