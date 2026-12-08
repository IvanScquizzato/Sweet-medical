import { jest } from '@jest/globals';
import { NotificacionService } from '../../services/notificacionService.js';

// ──────────────────────────────────────────────────────────────────────────────
// Mocks
// ──────────────────────────────────────────────────────────────────────────────

function crearRepoMock() {
  const store = new Map();
  return {
    save:   jest.fn(async (n) => { store.set(n.id, n); return n; }),
    update: jest.fn(async (n) => { store.set(n.id, n); return n; }),
    findById: jest.fn(async (id) => store.get(id) ?? null),
    findByDestinatarioAndLeida: jest.fn(async (userId, leida) =>
      [...store.values()].filter(
        (n) => n.destinatario?.id === userId && n.leida === leida
      )
    ),
    _store: store,
  };
}

function crearFactoryMock(notificacionesIniciales = []) {
  return {
    notificaciones: [...notificacionesIniciales],
    crearSegunEstadoTurno: jest.fn(),
  };
}

// ──────────────────────────────────────────────────────────────────────────────
// Fixtures
// ──────────────────────────────────────────────────────────────────────────────

const usuarioPaciente = { id: 'u-pac-1', nombreUsuario: 'juan.perez' };
const usuarioMedico   = { id: 'u-med-1', nombreUsuario: 'dr.gomez' };

function crearNotifMock(overrides = {}) {
  return {
    id:           'notif-1',
    destinatario: usuarioMedico,
    remitente:    usuarioPaciente,
    mensaje:      'Turno reservado',
    leida:        false,
    fechaHoraLeida: null,
    marcarComoLeida: jest.fn(function () {
      this.leida = true;
      this.fechaHoraLeida = new Date();
    }),
    marcarComoNoLeida: jest.fn(function () {
      this.leida = false;
      this.fechaHoraLeida = null;
    }),
    ...overrides,
  };
}

function crearTurno(estadoTurno = 'RESERVADO') {
  return {
    id:         'turno-1',
    estadoTurno,
    estado:     estadoTurno,
    medico:     { id: 'med-1', nombre: 'Gomez', usuario: usuarioMedico },
    paciente:   { id: 'pac-1', nombre: 'Juan Pérez', usuario: usuarioPaciente },
    fechaHora:  new Date(Date.now() + 2 * 60 * 60 * 1000),
    sede:       { id: 'sede-1', nombre: 'Sede Centro' },
    especialidad: { id: 'esp-1', nombre: 'Cardiología' },
  };
}

// ──────────────────────────────────────────────────────────────────────────────
// Tests: eventos de negocio
// ──────────────────────────────────────────────────────────────────────────────

describe('NotificacionService — eventos de negocio', () => {
  test('notificarReserva llama a factory y persiste la notificación', async () => {
    const notif   = crearNotifMock();
    const repo    = crearRepoMock();
    const factory = crearFactoryMock([notif]);
    const service = new NotificacionService(repo, factory);

    await service.notificarReserva(crearTurno('RESERVADO'));

    expect(factory.crearSegunEstadoTurno).toHaveBeenCalledTimes(1);
    expect(repo.save).toHaveBeenCalledWith(notif);
    expect(factory.notificaciones).toHaveLength(0); // se limpió la cola
  });

  test('notificarConfirmacion llama a factory y persiste la notificación', async () => {
    const notif   = crearNotifMock({ mensaje: 'Turno confirmado' });
    const repo    = crearRepoMock();
    const factory = crearFactoryMock([notif]);
    const service = new NotificacionService(repo, factory);

    await service.notificarConfirmacion(crearTurno('CONFIRMADO'));

    expect(factory.crearSegunEstadoTurno).toHaveBeenCalledTimes(1);
    expect(repo.save).toHaveBeenCalledWith(notif);
    expect(factory.notificaciones).toHaveLength(0);
  });

  test('notificarCancelacion pasa motivo al turno y persiste la notificación', async () => {
    const notif   = crearNotifMock({ mensaje: 'Turno cancelado' });
    const repo    = crearRepoMock();
    const factory = crearFactoryMock([notif]);
    const service = new NotificacionService(repo, factory);

    await service.notificarCancelacion(crearTurno('CANCELADO'), 'PACIENTE', 'No puedo asistir');

    expect(factory.crearSegunEstadoTurno).toHaveBeenCalledWith(
      expect.objectContaining({ canceladoPorRol: 'PACIENTE', motivo: 'No puedo asistir' })
    );
    expect(repo.save).toHaveBeenCalledTimes(1);
  });

  test('notificarRecordatorio persiste múltiples notificaciones', async () => {
    const notifs  = [crearNotifMock(), crearNotifMock({ id: 'notif-2', destinatario: usuarioPaciente })];
    const repo    = crearRepoMock();
    const factory = crearFactoryMock(notifs);
    const service = new NotificacionService(repo, factory);

    await service.notificarRecordatorio(crearTurno('RESERVADO'));

    expect(repo.save).toHaveBeenCalledTimes(2);
    expect(factory.notificaciones).toHaveLength(0);
  });

  test('persistirYLimpiar vacía la cola de la factory después de guardar', async () => {
    const notifs  = [crearNotifMock(), crearNotifMock({ id: 'notif-2' })];
    const repo    = crearRepoMock();
    const factory = crearFactoryMock(notifs);
    const service = new NotificacionService(repo, factory);

    await service.persistirYLimpiar();

    expect(repo.save).toHaveBeenCalledTimes(2);
    expect(factory.notificaciones).toHaveLength(0);
  });
});

// ──────────────────────────────────────────────────────────────────────────────
// Tests: consultas
// ──────────────────────────────────────────────────────────────────────────────

describe('NotificacionService — consultas', () => {
  test('getNoLeidas delega al repo con leida=false', async () => {
    const repo    = crearRepoMock();
    const service = new NotificacionService(repo, crearFactoryMock());

    await repo._store.set('n1', crearNotifMock({ destinatario: usuarioMedico, leida: false }));
    await repo._store.set('n2', crearNotifMock({ id: 'n2', destinatario: usuarioMedico, leida: true }));

    const resultado = await service.getNoLeidas(usuarioMedico.id);

    expect(repo.findByDestinatarioAndLeida).toHaveBeenCalledWith(usuarioMedico.id, false);
    expect(resultado).toHaveLength(1);
    resultado.forEach((n) => expect(n.leida).toBe(false));
  });

  test('getLeidas delega al repo con leida=true', async () => {
    const repo    = crearRepoMock();
    const service = new NotificacionService(repo, crearFactoryMock());

    await repo._store.set('n1', crearNotifMock({ destinatario: usuarioMedico, leida: true }));

    const resultado = await service.getLeidas(usuarioMedico.id);

    expect(repo.findByDestinatarioAndLeida).toHaveBeenCalledWith(usuarioMedico.id, true);
    expect(resultado).toHaveLength(1);
    resultado.forEach((n) => expect(n.leida).toBe(true));
  });
});

// ──────────────────────────────────────────────────────────────────────────────
// Tests: marcarComoLeida
// ──────────────────────────────────────────────────────────────────────────────

describe('NotificacionService — marcarComoLeida', () => {
  test('marca como leída y llama a repo.update', async () => {
    const notif   = crearNotifMock({ destinatario: usuarioMedico });
    const repo    = crearRepoMock();
    repo._store.set(notif.id, notif);
    const service = new NotificacionService(repo, crearFactoryMock());

    const resultado = await service.marcarComoLeida(notif.id, usuarioMedico.id);

    expect(notif.marcarComoLeida).toHaveBeenCalledTimes(1);
    expect(repo.update).toHaveBeenCalledWith(notif);
    expect(resultado.leida).toBe(true);
  });

  test('lanza error si la notificación no existe', async () => {
    const repo    = crearRepoMock();
    const service = new NotificacionService(repo, crearFactoryMock());

    await expect(
      service.marcarComoLeida('id-inexistente', usuarioMedico.id)
    ).rejects.toThrow('no encontrada');
  });

  test('lanza error si el usuario no es el destinatario', async () => {
    const notif = crearNotifMock({ destinatario: usuarioMedico });
    const repo  = crearRepoMock();
    repo._store.set(notif.id, notif);
    const service = new NotificacionService(repo, crearFactoryMock());

    await expect(
      service.marcarComoLeida(notif.id, usuarioPaciente.id)
    ).rejects.toThrow('permiso');
  });

  test('no llama a update si lanza error de permiso', async () => {
    const notif = crearNotifMock({ destinatario: usuarioMedico });
    const repo  = crearRepoMock();
    repo._store.set(notif.id, notif);
    const service = new NotificacionService(repo, crearFactoryMock());

    await service.marcarComoLeida(notif.id, usuarioPaciente.id).catch(() => {});

    expect(repo.update).not.toHaveBeenCalled();
  });
});

describe('NotificacionService — marcarComoNoLeida', () => {
  test('marca como no leída y llama a repo.update', async () => {
    const notif   = crearNotifMock({ destinatario: usuarioMedico, leida: true });
    const repo    = crearRepoMock();
    repo._store.set(notif.id, notif);
    const service = new NotificacionService(repo, crearFactoryMock());

    const resultado = await service.marcarComoNoLeida(notif.id, usuarioMedico.id);

    expect(notif.marcarComoNoLeida).toHaveBeenCalledTimes(1);
    expect(repo.update).toHaveBeenCalledWith(notif);
    expect(resultado.leida).toBe(false);
  });

  test('lanza error si la notificación no existe', async () => {
    const repo    = crearRepoMock();
    const service = new NotificacionService(repo, crearFactoryMock());

    await expect(
      service.marcarComoNoLeida('id-inexistente', usuarioMedico.id)
    ).rejects.toThrow('no encontrada');
  });

  test('lanza error si el usuario no es el destinatario', async () => {
    const notif = crearNotifMock({ destinatario: usuarioMedico });
    const repo  = crearRepoMock();
    repo._store.set(notif.id, notif);
    const service = new NotificacionService(repo, crearFactoryMock());

    await expect(
      service.marcarComoNoLeida(notif.id, usuarioPaciente.id)
    ).rejects.toThrow('permiso');
  });
});

// ──────────────────────────────────────────────────────────────────────────────
// Tests: Reintentos y Fallback de Canales (Fase 4)
// ──────────────────────────────────────────────────────────────────────────────

describe('NotificacionService — reintentos y fallback', () => {
  test('envía por Email exitosamente a la primera sin llamar a SMS', async () => {
    const mockEmailChannel = { enviar: jest.fn().mockResolvedValue(true) };
    const mockSmsChannel = { enviar: jest.fn().mockResolvedValue(true) };
    const service = new NotificacionService(crearRepoMock(), crearFactoryMock(), mockEmailChannel, mockSmsChannel);

    await service.enviarMensaje('usuarioTest', 'Mensaje de prueba', 2, 1);

    expect(mockEmailChannel.enviar).toHaveBeenCalledTimes(1);
    expect(mockSmsChannel.enviar).not.toHaveBeenCalled();
  });

  test('reintenta Email ante fallas y tiene éxito en el segundo intento', async () => {
    const mockEmailChannel = {
      enviar: jest.fn()
        .mockRejectedValueOnce(new Error('Falla temporal'))
        .mockResolvedValue(true)
    };
    const mockSmsChannel = { enviar: jest.fn().mockResolvedValue(true) };
    const service = new NotificacionService(crearRepoMock(), crearFactoryMock(), mockEmailChannel, mockSmsChannel);

    await service.enviarMensaje('usuarioTest', 'Mensaje de prueba', 2, 1);

    expect(mockEmailChannel.enviar).toHaveBeenCalledTimes(2);
    expect(mockSmsChannel.enviar).not.toHaveBeenCalled();
  });

  test('falla Email después de agotar reintentos y aplica fallback a SMS exitosamente', async () => {
    const mockEmailChannel = {
      enviar: jest.fn().mockRejectedValue(new Error('Falla persistente de red'))
    };
    const mockSmsChannel = { enviar: jest.fn().mockResolvedValue(true) };
    const service = new NotificacionService(crearRepoMock(), crearFactoryMock(), mockEmailChannel, mockSmsChannel);

    await service.enviarMensaje('usuarioTest', 'Mensaje de prueba', 2, 1);

    // Intentos: inicial + 2 reintentos = 3 llamadas
    expect(mockEmailChannel.enviar).toHaveBeenCalledTimes(3);
    // Cae en SMS
    expect(mockSmsChannel.enviar).toHaveBeenCalledTimes(1);
  });
});
