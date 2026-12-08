import { NotFoundError } from '../errors/AppError.js';

export function notFoundHandler(req, res, next) {
    next(new NotFoundError(`La ruta ${req.originalUrl} no existe`));
}