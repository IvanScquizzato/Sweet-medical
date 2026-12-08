import { jest } from '@jest/globals';

const mockGetNoLeidas       = jest.fn();
const mockGetLeidas         = jest.fn();
const mockMarcarComoLeida   = jest.fn();
const mockMarcarComoNoLeida = jest.fn();

jest.unstable_mockModule('../../services/notificacionService.js', () => ({
  notificacionService: {
    getNoLeidas:         mockGetNoLeidas,
    getLeidas:           mockGetLeidas,
    marcarComoLeida:     mockMarcarComoLeida,
    marcarComoNoLeida:   mockMarcarComoNoLeida,
  },
}));

const { getNoLeidas, getLeidas, marcarComoLeida, marcarComoNoLeida } =
  await import('../../controllers/notificacionController.js');

function crearReq({ userId = 'u-1', params = {} } = {}) {
  return { user: { id: userId }, params };
}

function crearRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json   = jest.fn().mockReturnValue(res);
  return res;
}

describe('getNoLeidas', () => {
  beforeEach(() => jest.clearAllMocks());

  test('retorna 200 con notificaciones no leídas', async () => {
    const notifs = [{ id: '1', mensaje: 'Turno reservado' }];
    mockGetNoLeidas.mockResolvedValue(notifs);
    const req = crearReq();
    const res = crearRes();
    await getNoLeidas(req, res);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ total: 1, notificaciones: notifs });
  });

  test('retorna 401 si no hay usuario autenticado', async () => {
    const req = { user: null, params: {} };
    const res = crearRes();
    await getNoLeidas(req, res);
    expect(res.status).toHaveBeenCalledWith(401);
  });

  test('retorna 500 si el servicio lanza error', async () => {
    mockGetNoLeidas.mockRejectedValue(new Error('Error de base de datos'));
    const req = crearReq();
    const res = crearRes();
    await getNoLeidas(req, res);
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Error de base de datos' });
  });
});

describe('getLeidas', () => {
  beforeEach(() => jest.clearAllMocks());

  test('retorna 200 con notificaciones leídas', async () => {
    const notifs = [{ id: '2', mensaje: 'Turno confirmado' }];
    mockGetLeidas.mockResolvedValue(notifs);
    const req = crearReq();
    const res = crearRes();
    await getLeidas(req, res);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ total: 1, notificaciones: notifs });
  });

  test('retorna 401 si no hay usuario autenticado', async () => {
    const req = { user: null, params: {} };
    const res = crearRes();
    await getLeidas(req, res);
    expect(res.status).toHaveBeenCalledWith(401);
  });

  test('retorna 500 si el servicio lanza error', async () => {
    mockGetLeidas.mockRejectedValue(new Error('Fallo inesperado'));
    const req = crearReq();
    const res = crearRes();
    await getLeidas(req, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });
});

describe('marcarComoLeida', () => {
  beforeEach(() => jest.clearAllMocks());

  test('retorna 200 con la notificación actualizada', async () => {
    const notif = { id: 'notif-1', leida: true };
    mockMarcarComoLeida.mockResolvedValue(notif);
    const req = crearReq({ params: { id: 'notif-1' } });
    const res = crearRes();
    await marcarComoLeida(req, res);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(notif);
    expect(mockMarcarComoLeida).toHaveBeenCalledWith('notif-1', 'u-1');
  });

  test('retorna 401 si no hay usuario autenticado', async () => {
    const req = { user: null, params: { id: 'notif-1' } };
    const res = crearRes();
    await marcarComoLeida(req, res);
    expect(res.status).toHaveBeenCalledWith(401);
  });

  test('retorna 404 si la notificación no existe', async () => {
    mockMarcarComoLeida.mockRejectedValue(new Error('Notificación no encontrada'));
    const req = crearReq({ params: { id: 'notif-inexistente' } });
    const res = crearRes();
    await marcarComoLeida(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ error: 'Notificación no encontrada' });
  });

  test('retorna 404 si el usuario no tiene permiso', async () => {
    mockMarcarComoLeida.mockRejectedValue(new Error('Sin permiso para esta acción'));
    const req = crearReq({ params: { id: 'notif-1' } });
    const res = crearRes();
    await marcarComoLeida(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  test('retorna 500 si el servicio lanza error inesperado', async () => {
    mockMarcarComoLeida.mockRejectedValue(new Error('Error interno'));
    const req = crearReq({ params: { id: 'notif-1' } });
    const res = crearRes();
    await marcarComoLeida(req, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });
});

describe('marcarComoNoLeida', () => {
  beforeEach(() => jest.clearAllMocks());

  test('retorna 200 con la notificación actualizada', async () => {
    const notif = { id: 'notif-1', leida: false };
    mockMarcarComoNoLeida.mockResolvedValue(notif);
    const req = crearReq({ params: { notificacionId: 'notif-1' } });
    const res = crearRes();
    await marcarComoNoLeida(req, res);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(notif);
    expect(mockMarcarComoNoLeida).toHaveBeenCalledWith('notif-1', 'u-1');
  });

  test('retorna 401 si no hay usuario autenticado', async () => {
    const req = { user: null, params: { notificacionId: 'notif-1' } };
    const res = crearRes();
    await marcarComoNoLeida(req, res);
    expect(res.status).toHaveBeenCalledWith(401);
  });

  test('retorna 404 si la notificación no existe', async () => {
    mockMarcarComoNoLeida.mockRejectedValue(new Error('Notificación no encontrada'));
    const req = crearReq({ params: { notificacionId: 'notif-inexistente' } });
    const res = crearRes();
    await marcarComoNoLeida(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });
});