import swaggerJSDoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Sweet Medical API',
      version: '1.0.0',
      description: 'API REST para la plataforma de gestión de turnos médicos Sweet Medical.',
    },
    servers: [
      {
        url: `http://localhost:${process.env.SERVER_PORT}`,
        description: 'Servidor local',
      },
    ],
    components: {
      schemas: {
        Turno: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            medicoId: { type: 'string' },
            pacienteId: { type: 'string' },
            servicioId: { type: 'string' },
            sedeId: { type: 'string' },
            fecha: { type: 'string', format: 'date-time' },
            estado: {
              type: 'string',
              enum: ['DISPONIBLE', 'RESERVADO', 'REALIZADO', 'CANCELADO']
            }
          }
        },
        Medico: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            nombre: { type: 'string' },
            apellido: { type: 'string' }
          }
        },
        Paciente: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            nombre: { type: 'string' },
            apellido: { type: 'string' }
          }
        },
        Servicio: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            nombre: { type: 'string' },
            tipo: {
              type: 'string',
              enum: ['ESPECIALIDAD', 'PRACTICA']
            },
            precio: { type: 'number' },
            descripcion: { type: 'string' }
          }
        },
        Notificacion: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            usuarioId: { type: 'string' },
            mensaje: { type: 'string' },
            leida: { type: 'boolean' },
            fecha: { type: 'string', format: 'date-time' }
          }
        },
        Disponibilidad: {
          type: 'object',
          properties: {
            diaSemana: {
              type: 'string',
              enum: ['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO', 'DOMINGO']
            },
            horaDesde: { type: 'string', example: '09:00' },
            horaHasta: { type: 'string', example: '17:00' },
            sede: { type: 'string', description: 'ID de la sede' }
          }
        },
        Cobertura: {
          type: 'object',
          properties: {
            resultado: {
              type: 'string',
              enum: ['TOTAL', 'PARCIAL', 'SIN_COBERTURA']
            },
            montoAPagar: { type: 'number' }
          }
        },
        HistorialPaciente: {
          type: 'object',
          properties: {
            turnoId: { type:'string' },
            paciente: { type:'object',properties:{
              id:{type:'string'},
              nombre:{type:'string'},
              dni:{type:'string'}
            } },
            medico: { type:'object',properties:{
              id:{type:'string'},
              nombre:{type:'string'},
              especialidades:{type:'array', items:{type:"string"}}
            } },
            especialidad: {type:'object', properties:{
              id:{type:'string'},
              nombre:{type:'string'},
              duracionTurnoEnMins:{type:'number'},
            }},
            practica: {type:'object', properties:{
              id:{type:'string'},
              codigo:{type:'string'},
              nombre:{type:'string'},
              duracionTurnoEnMins:{type:'number'},
            }},
            sedeId:{type:'string'},
            fecha:{type:'string'},
            estado:{type:'string'},
          }
        },
        ResultadoBusquedaTurno: {
          type: 'object',
          properties: {
            turnoId: { type:'string' },
            medico: { type:'object',properties:{
              id:{type:'string'},
              nombre:{type:'string'},
              especialidades:{type:'array', items:{type:"string"}}
            } },
            especialidad: {type:'object', properties:{
              id:{type:'string'},
              nombre:{type:'string'},
              duracionTurnoEnMins:{type:'number'},
              costoConsulta:{type:'number'}
            }},
            practica: {type:'object', properties:{
              id:{type:'string'},
              codigo:{type:'string'},
              nombre:{type:'string'},
              duracionTurnoEnMins:{type:'number'},
              costo:{type:'number'}
            }},
            sedeId:{type:'string'},
            fecha:{type:'string'},
            estado:{type:'string'},
            cobertura: { type:'string' },
            montoAPagar: { type: 'number' }
          }
        },
        Especialidad: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            nombre: { type: 'string' },
            duracionTurnoEnMins: { type: 'number' },
            costoConsulta: { type: 'number' }
          }
        },
        Practica: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            codigo: { type: 'string' },
            nombre: { type: 'string' },
            duracionTurnoEnMins: { type: 'number' },
            costo: { type: 'number' }
          }
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            error: { type: 'string' }
          }
        }
      }
    }
  },
  apis: ['./src/routes/*.js'], // Escanea los archivos de rutas para JSDoc comments
};

export const swaggerSpec = swaggerJSDoc(options);
