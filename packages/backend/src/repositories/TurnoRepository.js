import { BaseRepository } from './BaseRepository.js';
import { TurnoModel } from '../models/TurnoModel.js';
import { EstadoTurno } from '../domain/enums/EstadoTurno.js';
import mongoose from 'mongoose';

function idDesdeRefUsuario(usuario) {
  if (!usuario) return null;
  return (usuario._id ?? usuario).toString();
}

class TurnoRepository extends BaseRepository {
  constructor() {
    super(TurnoModel);
  }

  async findPendientesByMedico(medicoId) {
    return await this.find({ medico: medicoId, estado: "PENDIENTE" });
  }

  async findByMedico(medicoId, options = {}) {
    return await this.find({ medico: medicoId }, options);
  }

  async deleteFuturosDisponiblesByMedico(medicoId) {
    return await this.model.deleteMany({
      medico: medicoId,
      estado: EstadoTurno.DISPONIBLE,
      fechaHora: { $gt: new Date() },
    });
  }

  async findDisponiblesByMedico(medicoId) {
    return await this.find({ medico: medicoId, estado: EstadoTurno.DISPONIBLE });
  }

  async findByPacienteId(pacienteId, options = {}) {
    return await this.find({ paciente: pacienteId }, options);
  }
  

  async findByMedicoIdYPacienteId(pacienteId, medicoId, options = {}) {
    return await this.find({ paciente: pacienteId, medico: medicoId }, options);
  }
  
  async findByIdWithActores(id) {
    const turno = await this.model.findById(id)
      .populate({ path: 'medico', populate: { path: 'usuario' } })
      .populate({ path: 'paciente', populate: { path: 'usuario' } })
      .populate('especialidad')
      .populate('practica')
      .exec();

    if (!turno) return null;

    turno.usuarioIdMedico = idDesdeRefUsuario(turno.medico?.usuario);
    turno.usuarioIdPaciente = idDesdeRefUsuario(turno.paciente?.usuario);
    return turno;
  }
  
  async findByFiltros(filtros, projection, dictPracticas, dictEspecialidades) {
    const { 
    page = 1, limit = 10, sortBy = 'fechaHora', sortOrder = 'asc', pacienteId, medicoId, medicoNombre, especialidadNombre, practicaNombre, sedeNombre, 
    estado
    } = filtros;
    await new Promise((resolve) => setTimeout(resolve, 500))
    const pipeline = [{ $match: construirMatchQuery(filtros) }];

    const lookupMedico = [
      { $lookup: { from: 'medicos', localField: 'medico', foreignField: '_id', as: 'medico' } },
      { $unwind: { path: '$medico', preserveNullAndEmptyArrays: true } },
    ]

    const lookupPractica = [
      { $lookup: { from: 'practicas', localField: 'practica', foreignField: '_id', as: 'practica' } },
      { $unwind: { path: '$practica', preserveNullAndEmptyArrays: true } }
    ];
    const lookupEspecialidad = [
      { $lookup: { from: 'especialidads', localField: 'especialidad', foreignField: '_id', as: 'especialidad' } },
      { $unwind: { path: '$especialidad', preserveNullAndEmptyArrays: true } }
    ]

    const lookupSede = [
      { $lookup: { from: 'sedes', localField: 'sede', foreignField: '_id', as: 'sede' } },
      { $unwind: { path: '$sede', preserveNullAndEmptyArrays: true } }
    ]

    if (medicoNombre){
      pipeline.push(
        ...lookupMedico,
        {$match:{'medico.nombre':medicoNombre}}
      )
    }
    if (especialidadNombre){
      pipeline.push(
        ...lookupEspecialidad,
        {$match:{'especialidad.nombre':especialidadNombre}}
      )
    }
    if (practicaNombre){
      pipeline.push(
        ...lookupPractica,
        {$match:{'practica.nombre':practicaNombre}}
      )
    }
    if (sedeNombre){
      pipeline.push(
        ...lookupSede,
        {$match:{'sede.nombre':sedeNombre}}
      )
    }

    if (sortBy === 'costo') {
      pipeline.push(
        ...(!practicaNombre ? lookupPractica : []),
        ...(!especialidadNombre ? lookupEspecialidad : []),
        ...construirPipelineDeCosto(dictPracticas, dictEspecialidades)
      );
    }

    pipeline.push({ $sort: { [sortBy]: (sortOrder === 'asc' ? 1 : -1) } });

    const accionesDespuesLimit = [
      ...(!medicoNombre ? lookupMedico:[]),
      ...(sortBy !== 'costo' && !practicaNombre ? lookupPractica : []),
      ...(sortBy !== 'costo' && !especialidadNombre ? lookupEspecialidad : []),
      ...(!sedeNombre ? lookupSede : []),
      ...(projection ? [{ $project: projection }] : [])
    ];


    const skipIndex = (page - 1) * limit;
    pipeline.push({
      $facet: {
        turnos: [{ $skip: skipIndex }, { $limit: limit }, ...accionesDespuesLimit],
        cantidadTurnos: [{ $count: 'total_turnos' }]
      }
    });

    const result = (await this.model.aggregate(pipeline))[0];
    

    return {
      items: result.turnos,
      total: result.cantidadTurnos[0]?.total_turnos || 0, 
      page,
      limit
    };
  }
  
  async findFuturosByMedicoAndEstado(medicoId, estado) {
    return await this.find({
      medico: medicoId,
      estado: estado,
      fechaHora: { $gte: new Date() },
    });
  }

  async findTurnosDeManiana() {
    const inicioManiana = new Date();
    inicioManiana.setDate(inicioManiana.getDate() + 1);
    inicioManiana.setHours(0, 0, 0, 0);

    const finManiana = new Date();
    finManiana.setDate(finManiana.getDate() + 1);
    finManiana.setHours(23, 59, 59, 999);

    return await this.find({
      fechaHora: { $gte: inicioManiana, $lte: finManiana },
    });
  }
  
}



const construirMatchQuery = (filtros) => {
  const query = {};
  if (filtros.pacienteId) query.paciente = new mongoose.Types.ObjectId(filtros.pacienteId);
  if (filtros.medicoId) query.medico = new mongoose.Types.ObjectId(filtros.medicoId);
  if (filtros.practicaId) query.practica = (filtros.practicaId !== 'null' ? new mongoose.Types.ObjectId(filtros.practicaId) : null);
  if (filtros.especialidadId) query.especialidad = (filtros.especialidadId !== 'null' ? new mongoose.Types.ObjectId(filtros.especialidadId) : null);
  if (filtros.sedeId) query.sede = new mongoose.Types.ObjectId(filtros.sedeId);
  if (filtros.estado) query.estado = filtros.estado;
  if (filtros.pacienteId) query.paciente = new mongoose.Types.ObjectId(filtros.pacienteId);

  if (filtros.fechaDesde || filtros.fechaHasta) {
    query.fechaHora = {};
    if (filtros.fechaDesde) query.fechaHora.$gte = new Date(filtros.fechaDesde);
    if (filtros.fechaHasta) query.fechaHora.$lte = new Date(filtros.fechaHasta);
  }
  return query;
};

const construirPipelineDeCosto = (
  dictPracticas = [],
  dictEspecialidades = [],
) => {
  // Convertimos todo directamente adentro de la declaración para ahorrar variables

  return [
    {
      $addFields: {
        dictPracticas: { $arrayToObject: [dictPracticas] },
        dictEspecialidades: { $arrayToObject: [dictEspecialidades] },
      },
    },
    {
      $addFields: {
        costo: {
          $add: [
            // Prácticas
            {
              $multiply: [
                { $ifNull: ["$practica.costo", 0] },
                {
                  $cond: {
                    if: "$practica._id",
                    then: {
                      $ifNull: [
                        {
                          $getField: {
                            field: { $toString: "$practica._id" },
                            input: "$dictPracticas",
                          },
                        },
                        1,
                      ],
                    },
                    else: 1,
                  },
                },
              ],
            },
            //Especialidad
            {
              $multiply: [
                { $ifNull: ["$especialidad.costoConsulta", 0] },
                {
                  $cond: {
                    if: "$especialidad._id",
                    then: { $ifNull: [{ $getField: { field: { $toString: "$especialidad._id" }, input: "$dictEspecialidades"}}, 1]},
                    else: 1
                  }
                }
              ]
            }
          ]
        }
      }
    },
    { $project: { dictPracticas: 0, dictEspecialidades: 0 } },
  ];
};



export const turnoRepository = new TurnoRepository();
