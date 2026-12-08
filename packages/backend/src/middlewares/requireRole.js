export function requireRole(rol) {
  return (req, res, next) => {
    if (req.user?.rol !== rol) {
      return res.status(403).json({ message: `Se requiere rol ${rol}` });
    }
    next();
  };
}

export const requireMedico = requireRole('MEDICO');
export const requirePaciente = requireRole('PACIENTE');
