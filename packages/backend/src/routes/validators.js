import { z } from 'zod';

export const loginSchema = z.object({
  nombreUsuario: z.string({
    required_error: 'El nombre de usuario es obligatorio',
    invalid_type_error: 'El nombre de usuario debe ser un texto'
  }).min(1, 'El nombre de usuario es obligatorio'),
  password: z.string({
    required_error: 'La contraseña es obligatoria',
    invalid_type_error: 'La contraseña debe ser un texto'
  }).min(1, 'La contraseña es obligatoria')
});

export const cancelacionPacienteSchema = z.object({
  motivo: z.string({ 
    required_error: 'El motivo de la cancelación es obligatorio',
    invalid_type_error: 'El motivo de la cancelación debe ser un texto'
  })
});

export const cancelacionMedicoSchema = z.object({
  motivo: z.string({ 
    required_error: 'El motivo de la cancelación es obligatorio',
    invalid_type_error: 'El motivo de la cancelación debe ser un texto'
  })
});

export const cambioFechaSchema = z.object({
  nuevaFecha: z.coerce.date({
    required_error: 'La nueva fecha es obligatoria',
    invalid_type_error: 'La nueva fecha debe ser válida',
  }),
  motivo: z.string({
    required_error: 'El motivo es obligatorio',
  }),
});

export const rechazarPropuestaSchema = z.object({
  motivoRechazo: z.string({
    required_error: 'El motivo del rechazo es obligatorio',
  }),
});

export const disponibilidadSchema = z.array(
  z.object({
    diaSemana: z.string({
      required_error: 'El día de la semana es obligatorio',
      invalid_type_error: 'El día de la semana debe ser un texto'
    }),
    horaDesde: z.string({
      required_error: 'La hora de inicio es obligatoria',
      invalid_type_error: 'La hora de inicio debe ser un texto'
    }).regex(/^\d{2}:\d{2}$/, 'El formato debe ser HH:MM'),
    horaHasta: z.string({
      required_error: 'La hora de fin es obligatoria',
      invalid_type_error: 'La hora de fin debe ser un texto'
    }).regex(/^\d{2}:\d{2}$/, 'El formato debe ser HH:MM'),
    sede: z.string({
      required_error: 'El id de la sede es obligatorio',
      invalid_type_error: 'El id de la sede debe ser un texto',
    }),
  }).passthrough() 
);

export const servicioSchema = z.object({
  id: z.string({
    required_error: 'El id del servicio es obligatorio',
    invalid_type_error: 'El id del servicio debe ser un texto',
  }),
  tipo: z.enum(['ESPECIALIDAD', 'PRACTICA'], {
    required_error: 'El tipo debe ser ESPECIALIDAD o PRACTICA',
    invalid_type_error: 'El tipo debe ser ESPECIALIDAD o PRACTICA',
  }),
  descripcion: z.string({
    invalid_type_error: 'La descripción debe ser un texto'
  }).optional()
});



const mongoIdRegex = /^[0-9a-fA-F]{24}$/;
const estadoHistorialDefault = { $nin: ['DISPONIBLE', 'RESERVADO'] };


export const historialSchema = z.object({
  // IDs
  pacienteId: z.preprocess(
    (val) => (val === undefined ? undefined : val),
    z.string().min(1, "Elid del paciente es obligatorio").length(24, "El id del paciente debe tener exactamente 24 caracteres")
      .regex(mongoIdRegex, "El id del paciente tiene un formato inválido para MongoDB")
  ),

  medicoId: z.preprocess(
    (val) => (val === "" || val === undefined ? undefined : val),
    z.string().length(24, "El id del médico debe tener 24 caracteres").regex(mongoIdRegex, "Formato inválido").optional()
  ),

  especialidadId: z.preprocess(
    (val) => (val === "" || val === undefined ? undefined : val),
    z.string().length(24, "El id de especialidad debe tener 24 caracteres").regex(mongoIdRegex, "Formato inválido").optional()
  ),

  practicaId: z.preprocess(
    (val) => (val === "" || val === undefined ? undefined : val),
    z.string().length(24, "El id de práctica debe tener 24 caracteres").regex(mongoIdRegex, "Formato inválido").optional()
  ),

  sedeId: z.preprocess(
    (val) => (val === "" || val === undefined ? undefined : val),
    z.string().length(24, "El id de la sede debe tener 24 caracteres").regex(mongoIdRegex, "Formato inválido").optional()
  ),

  //Nombres
  medicoNombre: z.preprocess(
    (val) => (val === "" || val === undefined ? undefined : val),
    z.string().optional()
  ),
  especialidadNombre:z.preprocess(
    (val) => (val === "" || val === undefined ? undefined : val),
    z.string().optional()),
  practicaNombre:z.preprocess(
    (val) => (val === "" || val === undefined ? undefined : val),
    z.string().optional()), 
  sedeNombre:z.preprocess(
    (val) => (val === "" || val === undefined ? undefined : val),
    z.string().optional()),

  //Estado
  estado: z.preprocess(
    (val) => (val === undefined || val === '' ? estadoHistorialDefault : val),
    z.union([
      z.enum(['CONFIRMADO', 'CANCELADO', 'REALIZADO'], {
        invalid_type_error: 'Estado invalido, estado no debe ser DISPONIBLE ni RESERVADO'
      }),
      z.object({
        $nin: z.array(z.enum(['DISPONIBLE', 'RESERVADO']))
      })
    ])
  ),

  // Fechas
  fechaDesde: z.coerce.date({ invalid_type_error: 'La fechaDesde debe ser valida' }).optional(),
  fechaHasta: z.coerce.date({ invalid_type_error: 'La fechaHasta debe ser valida' }).optional(),

  // Paginación
  page: z.string({ invalid_type_error: 'La pagina debe ser un número válido' })
    .default('1')
    .refine(val => /^\d+$/.test(val), { message: 'La página debe ser un número entero válido sin letras ni decimales' })
    .transform(Number)
    .refine(val => val >= 1, { message: 'La pagina debe ser mayor a uno' }),

  limit: z.string({ invalid_type_error: 'El límite debe ser un número válido' })
    .default('10')
    .refine(val => /^\d+$/.test(val), { message: 'El límite debe ser un número entero válido sin letras ni decimales' })
    .transform(Number)
    .refine(val => val >= 1, { message: 'El limit debe ser mayor a uno' }),

  // Ordenamiento
  sortOrder: z.enum(['asc', 'desc'], {
    invalid_type_error: 'El ordenamiento puede ser asc o desc'
  }).optional().default('asc')

}).refine((datos) => { //Fecha hasta posterior a fecha desde
  if (datos.fechaDesde && datos.fechaHasta) {
    return datos.fechaHasta > datos.fechaDesde;
  }
  return true;
}, {
  message: "La 'fecha hasta' debe ser posterior a la 'fecha desde'",
  path: ["fechaHasta"]
})