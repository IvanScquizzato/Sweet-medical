import { notificacionService } from '../services/notificacionService.js';

export const getNoLeidas = async (req, res) => {
  try {
    // req.user viene del authMiddleware (payload del JWT)
    const userId = req.user?.idUsuario || req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Usuario no autenticado.' });
    }

    const notificaciones = await notificacionService.getNoLeidas(userId);
    return res.status(200).json({ total: notificaciones.length, notificaciones });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const getLeidas = async (req, res) => {
  try {
    const userId = req.user?.idUsuario || req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Usuario no autenticado.' });
    }

    const notificaciones = await notificacionService.getLeidas(userId);
    return res.status(200).json({ total: notificaciones.length, notificaciones });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const marcarComoLeida = async (req, res) => {
  try {
    const userId = req.user?.idUsuario || req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Usuario no autenticado.' });
    }

    // Admite tanto :notificacionId (definido en el router) como :id como fallback
    const id = req.params?.notificacionId || req.params?.id;
    if (!id) {
      return res.status(400).json({ error: 'Falta especificar el ID de la notificación.' });
    }

    const notif = await notificacionService.marcarComoLeida(id, userId);
    return res.status(200).json(notif);
  } catch (error) {
    if (error.message.includes('no encontrada') || error.message.includes('permiso')) {
      return res.status(404).json({ error: error.message });
    }
    return res.status(500).json({ error: error.message });
  }
};

export const marcarComoNoLeida = async (req, res) => {
  try {
    const userId = req.user?.idUsuario || req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Usuario no autenticado.' });
    }

    const id = req.params?.notificacionId || req.params?.id;
    if (!id) {
      return res.status(400).json({ error: 'Falta especificar el ID de la notificación.' });
    }

    const notif = await notificacionService.marcarComoNoLeida(id, userId);
    return res.status(200).json(notif);
  } catch (error) {
    if (error.message.includes('no encontrada') || error.message.includes('permiso')) {
      return res.status(404).json({ error: error.message });
    }
    return res.status(500).json({ error: error.message });
  }
};

export const eliminarNotificacion = async (req, res) => {
  try {
    const userId = req.user?.idUsuario || req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Usuario no autenticado.' });
    }

    const id = req.params?.notificacionId || req.params?.id;
    if (!id) {
      return res.status(400).json({ error: 'Falta especificar el ID de la notificación.' });
    }

    const resultado = await notificacionService.eliminar(id, userId);
    return res.status(200).json(resultado);
  } catch (error) {
    if (error.message.includes('no encontrada') || error.message.includes('permiso')) {
      return res.status(404).json({ error: error.message });
    }
    return res.status(500).json({ error: error.message });
  }
};

export const eliminarTodasNotificaciones = async (req, res) => {
  try {
    const userId = req.user?.idUsuario || req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Usuario no autenticado.' });
    }

    const resultado = await notificacionService.eliminarTodas(userId);
    return res.status(200).json(resultado);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
