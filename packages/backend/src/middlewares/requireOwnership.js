// Verifican que el ID de la URL coincida con el perfil del usuario autenticado.
// Deben ejecutarse después de authMiddleware (y requireRole si aplica).

export function requireOwnMedicoId(paramName = 'medicoId') {
  return (req, res, next) => {
    if (!req.user?.medicoId || req.params[paramName] !== req.user.medicoId) {
      return res.status(403).json({ message: 'No puede operar sobre otro médico' });
    }
    next();
  };
}

export function requireOwnPacienteId(paramName = 'pacienteId') {
  return (req, res, next) => {
    if (!req.user?.pacienteId || req.params[paramName] !== req.user.pacienteId) {
      return res.status(403).json({ message: 'No puede operar sobre otro paciente' });
    }
    next();
  };
}
