import { AppError } from '../errors/AppError.js';

export function errorHandler(err, req, res, next) {
    if(res.headersSent) {
        return next(err);
    }

    if(err.name === 'ZodError') {
        const zodIssues = JSON.parse(err.message);
        return res.status(400).json({
        status: 'fail',
        message: 'Error de validación de entrada',
        errors: zodIssues && zodIssues.length > 0 
            ? zodIssues.map(e => ({ 
                campo: e.path.join('.'), 
                mensaje: e.message 
              })) 
            : err.message,
        timestamp: new Date().toISOString(),
    });
    }

    if(err instanceof AppError) {
        return res.status(err.statusCode).json({
            status: err.status,
            message: err.message,
            timestamp: err.timestamp,
        });
    }

    console.error('[Error No Controlado]', err);

    return res.status(500).json({
        status: 'error',
        message: 'Error interno del servidor',
        timestamp: new Date().toISOString(),
    });
}