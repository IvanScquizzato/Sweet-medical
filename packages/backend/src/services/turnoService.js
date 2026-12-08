import { notificacionService } from './notificacionService.js';
import { coberturaService } from './coberturaService.js';
import { turnoRepository } from '../repositories/TurnoRepository.js';
import { planRepository } from '../repositories/PlanRepository.js'
import { pacienteRepository } from '../repositories/PacienteRepository.js'
import { NotFoundError, ConflictError, BadRequestError, ForbiddenError } from '../errors/AppError.js';
import { EstadoTurno } from "../domain/enums/EstadoTurno.js";
import { NivelCobertura } from '../domain/enums/NivelCobertura.js';
import { formatearFechaHora } from '../utils/formatearFecha.js';

function idRefToString(ref) {
  if (ref == null) return null;
  if (typeof ref === 'string') return ref;
  return (ref._id ?? ref).toString();
}
import { propuestaRepository } from '../repositories/PropuestaRepository.js';
import { Propuesta } from '../domain/turnosyAgenda/Propuesta.js';
import { PropuestaEstado } from '../domain/enums/PropuestaEstado.js';

export class TurnoService {

  async reservarTurno(turnoId, pacienteId) {
    const turno = await this.encontrarTurno(turnoId)
    this.validarTurnoDisponible(turno);
    if ( (await this.encontrarReservadosSolapados(turno)).length > 0 ){
      throw new ConflictError('Hay turnos reservados que se solapan con el que se quiere reservar. ')
    }

    // El costo que trae el turno al generarse es el precio de lista (sin ningún
    // paciente todavía); al reservar, se recalcula y se persiste según el plan
    // real del paciente que reserva, para que quede fijo en el turno reservado.
    const paciente = await pacienteRepository.findById(pacienteId);
    if (!paciente) {
      throw new NotFoundError(`No existe paciente con id ${pacienteId}`);
    }
    const planPaciente = await planRepository.findById(paciente.plan);
    const turnoConServicios = await turnoRepository.findByIdWithActores(turnoId);
    const costoSegunPlan = this.calcularCostoTurno(turnoConServicios, planPaciente);

    turno.actualizarEstado(EstadoTurno.RESERVADO, pacienteId, "Reserva de Paciente")
    turno.paciente = pacienteId
    turno.costo = costoSegunPlan
    await turnoRepository.update(turno.id, turno)

    await this.eliminarDisponiblesSolapados(turno)

    const turnoConActores = await turnoRepository.findByIdWithActores(turno.id)
    await notificacionService.notificarReserva(turnoConActores)

    return { id: turnoId, estado: 'RESERVADO', paciente: pacienteId };
  }

  async eliminarDisponiblesSolapados(turnoReservado) {
    const solapados = await turnoRepository.find({
      medico: turnoReservado.medico,
      _id: { $ne: turnoReservado._id },
      estado: EstadoTurno.DISPONIBLE,
      fechaHora: { $lt: turnoReservado.fechaHoraFin },
      fechaHoraFin: { $gt: turnoReservado.fechaHora },
    });

    for (const solapado of solapados) {
      await turnoRepository.delete(solapado.id);
    }
  }

  async encontrarReservadosSolapados(turnoAReservar){
    return await turnoRepository.find({
      medico: turnoAReservar.medico,
      _id: { $ne: turnoAReservar._id },
      estado: EstadoTurno.RESERVADO,
      fechaHora: { $lt: turnoAReservar.fechaHoraFin },
      fechaHoraFin: { $gt: turnoAReservar.fechaHora },
    });
  }

  async cancelarTurnoPorPaciente(turnoId, pacienteId, motivo) {
    const turno = await turnoRepository.findByIdWithActores(turnoId);
    if (!turno) {
      throw new NotFoundError(`Turno ${turnoId} not found`);
    }
    this.validarTurnoPacienteCancelable(turno, pacienteId);
    turno.actualizarEstado(EstadoTurno.CANCELADO, pacienteId, motivo);
    await turnoRepository.update(turno.id, turno);

    const turnoConActores = await turnoRepository.findByIdWithActores(turno.id)
    await notificacionService.notificarCancelacion(turnoConActores, 'PACIENTE', motivo);

    return { message: "Turno cancelado exitosamente" };
  }

  async cancelarTurnoPorMedico(medicoId, turnoId, motivo) {
    const turno = await turnoRepository.findByIdWithActores(turnoId);
    if (!turno) {
      throw new NotFoundError(`Turno ${turnoId} not found`);
    }
    this.validarTurnoMedicoCancelable(turno, medicoId)

    turno.actualizarEstado(EstadoTurno.CANCELADO, medicoId, motivo)
    await turnoRepository.update(turno.id, turno);

    const turnoConActores = await turnoRepository.findByIdWithActores(turno.id)
    await notificacionService.notificarCancelacion(turnoConActores, 'MEDICO', motivo);

    return { message: "Turno cancelado exitosamente por el médico" };
  }

  async generarPropuestaCambioFecha(turnoId, nuevaFecha, user, motivo) {
    const turno = await this.encontrarTurno(turnoId);

    const esPaciente = this.validarParticipanteDelTurno(turno, user);

    // Validar si ya existe una propuesta pendiente
    const propuestaExistente = await propuestaRepository.findPendienteByTurnoId(turnoId);
    if (propuestaExistente) {
      throw new ConflictError("Ya existe una propuesta de cambio de fecha pendiente para este turno");
    }

    const turnoConActores = await turnoRepository.findByIdWithActores(turnoId);
    const destinoId = esPaciente ? turnoConActores.usuarioIdMedico : turnoConActores.usuarioIdPaciente;
    const emisor = esPaciente ? 'El paciente' : 'El médico';

    // Persistir la propuesta
    const propuesta = new Propuesta(turnoId, new Date(nuevaFecha), motivo, user.idUsuario);
    await propuestaRepository.create(propuesta);

    if (destinoId) {
      await notificacionService.crearNotificacion(
        destinoId,
        `${emisor} propone cambiar la fecha del turno al ${formatearFechaHora(nuevaFecha)}.`
      );
    }

    return { message: "Propuesta de cambio de fecha enviada" };
  }

  async rechazarCambioFecha(turnoId, user, motivoRechazo) {
    const turno = await this.encontrarTurno(turnoId);

    const esPaciente = this.validarParticipanteDelTurno(turno, user);

    // Buscar la propuesta pendiente
    const propuesta = await propuestaRepository.findPendienteByTurnoId(turnoId);
    if (!propuesta) {
      throw new NotFoundError("No hay propuesta de cambio de fecha pendiente para este turno");
    }

    // Actualizar estado de la propuesta
    propuesta.estado = PropuestaEstado.RECHAZADA;
    await propuestaRepository.update(propuesta._id, propuesta);

    const turnoConActores = await turnoRepository.findByIdWithActores(turnoId);
    const destinoId = esPaciente ? turnoConActores.usuarioIdMedico : turnoConActores.usuarioIdPaciente;

    if (destinoId) {
      await notificacionService.crearNotificacion(
        destinoId,
        `La propuesta de cambio de fecha para el turno ha sido rechazada. Motivo: ${motivoRechazo}`
      );
    }

    return { message: "Cambio de fecha rechazado" };
  }

  async confirmarCambioFecha(turnoId, user) {
    const turno = await this.encontrarTurno(turnoId);

    this.validarParticipanteDelTurno(turno, user);

    // Buscar la propuesta pendiente
    const propuesta = await propuestaRepository.findPendienteByTurnoId(turnoId);
    if (!propuesta) {
      throw new NotFoundError("No hay propuesta de cambio de fecha pendiente para este turno");
    }

    // Actualizar estado de la propuesta
    propuesta.estado = PropuestaEstado.ACEPTADA;
    await propuestaRepository.update(propuesta._id, propuesta);

    // Actualizar fecha del turno y mantener la duración original
    if (turno.fechaHora && turno.fechaHoraFin) {
      const duracion = turno.fechaHoraFin.getTime() - turno.fechaHora.getTime();
      turno.fechaHoraFin = new Date(propuesta.fechaHora.getTime() + duracion);
    }
    turno.fechaHora = propuesta.fechaHora;

    // Actualizar el estado del turno a CONFIRMADO
    turno.actualizarEstado(EstadoTurno.CONFIRMADO, user.idUsuario, "Cambio de fecha confirmado");
    await turnoRepository.update(turnoId, turno);

    const turnoConActores = await turnoRepository.findByIdWithActores(turnoId);
    if (turnoConActores.usuarioIdPaciente) {
      await notificacionService.crearNotificacion(
        turnoConActores.usuarioIdPaciente,
        `El turno ha sido confirmado.`
      );
    }
    if (turnoConActores.usuarioIdMedico) {
      await notificacionService.crearNotificacion(
        turnoConActores.usuarioIdMedico,
        `El turno ha sido confirmado.`
      );
    }

    return { message: "Cambio de fecha confirmado" };
  }

  async realizarTurno(medicoId, turnoId) {
    const turno = await this.encontrarTurno(turnoId);
    this.validarTurnoMedicoRealizable(turno, medicoId);

    turno.actualizarEstado(EstadoTurno.REALIZADO, medicoId, 'Se ha realizado el turno');
    await turnoRepository.update(turno.id, turno);

    const turnoConActores = await turnoRepository.findByIdWithActores(turno.id)
    await notificacionService.notificarRealizacion(turnoConActores);

    return {
      message: 'Turno marcado como realizado',
      turno: { id: turno.id, estado: EstadoTurno.REALIZADO },
    };
  }

  async confirmarTurnoPorMedico(medicoId, turnoId) {
    const turno = await this.encontrarTurno(turnoId);
    this.validarTurnoMedicoConfirmable(turno, medicoId);

    turno.actualizarEstado(EstadoTurno.CONFIRMADO, medicoId, 'Médico confirmó el turno');
    await turnoRepository.update(turno.id, turno);

    const turnoConActores = await turnoRepository.findByIdWithActores(turno.id)
    await notificacionService.notificarConfirmacion(turnoConActores);

    return {
      message: 'Turno confirmado exitosamente',
      turno: { id: turno.id, estado: EstadoTurno.CONFIRMADO }
    };
  }

  async getTurnosPacientePorMedico(medicoId, pacienteId) {
    return await turnoRepository.findByMedicoIdYPacienteId(pacienteId, medicoId);
  }

  async getTurnosPacientePopulated(pacienteId) {
    const turnos = await turnoRepository.model.find({ paciente: pacienteId })
      .populate('medico')
      .populate('especialidad')
      .populate('practica')
      .populate('sede')
      .populate('paciente')
      .exec();

    return this.mapearTurnosConPropuestas(turnos);
  }

  async getTurnosMedicoPopulated(medicoId) {
    // Se excluyen los turnos DISPONIBLE (huecos libres sin paciente, generados por el cron job):
    // no son "mi agenda" y sumarlos infla innecesariamente la consulta y el mapeo de propuestas.
    const turnos = await turnoRepository.model.find({ medico: medicoId, paciente: { $ne: null } })
      .populate('medico')
      .populate('paciente')
      .populate('especialidad')
      .populate('practica')
      .populate('sede')
      .populate('paciente')
      .exec();
    return this.mapearTurnosConPropuestas(turnos);
  }

  // Trae todas las propuestas pendientes de los turnos dados en una sola consulta
  // (en vez de un await por turno), y arma el DTO de cada uno con su propuesta si tiene.
  async mapearTurnosConPropuestas(turnos) {
    const turnoIds = turnos.map((t) => t._id);
    const propuestas = await propuestaRepository.find({
      turnoId: { $in: turnoIds },
      estado: PropuestaEstado.PENDIENTE,
    });
    const propuestaPorTurnoId = new Map(propuestas.map((p) => [p.turnoId.toString(), p]));

    return turnos.map((t) => {
      const dto = this.dtoResultadoBusquedaReservados(t);
      const propuesta = propuestaPorTurnoId.get(t._id.toString());
      dto.propuestaPendiente = propuesta ? {
        nuevaFecha: propuesta.fechaHora,
        motivo: propuesta.motivo,
        propuestaPor: (t.paciente && propuesta.generadorId.toString() === t.paciente.usuario.toString()) ? 'paciente' : 'medico'
      } : null;
      return dto;
    });
  }

  validarTurnoDisponible(turno) {
    if (turno.estado !== EstadoTurno.DISPONIBLE) {
      throw new BadRequestError(`Turno ${turno.id} no esta disponible`);
    }
  }

  validarTurnoPacienteCancelable(turno, pacienteId) { //Validar que esta ocupado y que le pertenece al paciente
    if (!this.faltaMasDeUnaHora(turno.fechaHora, new Date())) {
      throw new BadRequestError(this.mensajeAnticipacionCancelacionInsuficiente(turno))
    }
    if (turno.estado !== EstadoTurno.RESERVADO && turno.estado !== EstadoTurno.CONFIRMADO) {
      throw new BadRequestError(`Turno ${turno.id}, con estado: ${turno.estado}. Solo se pueden cancelar turnos en estado reservado o confirmado`);
    }
    if (idRefToString(turno.paciente) !== pacienteId) {
      throw new BadRequestError(`Turno ${turno.id} fue reservado para otro paciente`);
    }
  }

  validarTurnoMedicoCancelable(turno, medicoId) {
    if (!this.faltaMasDeUnaHora(turno.fechaHora, new Date())) {
      throw new BadRequestError(this.mensajeAnticipacionCancelacionInsuficiente(turno, { esMedico: true }));
    }
    if (turno.estado !== EstadoTurno.RESERVADO && turno.estado !== EstadoTurno.DISPONIBLE && turno.estado !== EstadoTurno.CONFIRMADO) {
      throw new BadRequestError(`Turno ${turno.id}, con estado: ${turno.estado}. Solo se pueden cancelar turnos en estado reservado, disponible o confirmado`);
    }
    if (idRefToString(turno.medico) !== medicoId) {
      throw new BadRequestError(`Turno ${turno.id} pertenece a otro médico`);
    }
  }

  validarTurnoMedicoRealizable(turno, medicoId) {
    if (turno.estado !== EstadoTurno.RESERVADO && turno.estado !== EstadoTurno.CONFIRMADO) {
      throw new BadRequestError(`Turno ${turno.id}, con estado: ${turno.estado}. Solo se pueden realizar turnos en estado reservado o confirmado`);
    }
    if (idRefToString(turno.medico) !== medicoId) {
      throw new BadRequestError(`Turno ${turno.id} pertenece a otro médico`);
    }
    if (!turno.paciente) {
      throw new BadRequestError(`Turno ${turno.id} no tiene paciente asignado`);
    }
  }

  validarTurnoMedicoConfirmable(turno, medicoId) {
    if (turno.estado !== EstadoTurno.RESERVADO) {
      throw new BadRequestError(`Turno ${turno.id}, con estado: ${turno.estado}. Solo se pueden confirmar turnos en estado reservado`);
    }
    if (idRefToString(turno.medico) !== medicoId) {
      throw new BadRequestError(`Turno ${turno.id} pertenece a otro médico`);
    }
    if (!turno.paciente) {
      throw new BadRequestError(`Turno ${turno.id} no tiene paciente asignado`);
    }
  }

  validarParticipanteDelTurno(turno, user) {
    const esPaciente = Boolean(user.pacienteId && turno.paciente && idRefToString(turno.paciente) === user.pacienteId);
    const esMedico = Boolean(user.medicoId && turno.medico && idRefToString(turno.medico) === user.medicoId);
    if (!esPaciente && !esMedico) {
      throw new ForbiddenError(`No participa del turno ${turno.id}`);
    }
    return esPaciente;
  }

  faltaMasDeUnaHora(fechaAMedir, fechaActual) {
    const diffMS = fechaAMedir - fechaActual;
    const msPorHora = 1000 * 60 * 60
    return Math.floor(diffMS / msPorHora) >= 1;
  }

  mensajeAnticipacionCancelacionInsuficiente(turno, { esMedico = false } = {}) {
    const fecha = formatearFechaHora(turno.fechaHora);

    if (esMedico) {
      const nombrePaciente = turno.paciente?.nombre ?? 'el paciente';
      return `El turno con el paciente ${nombrePaciente}, con fecha: ${fecha}. Solo se puede cancelar con más de 1 hora de anticipación`;
    }

    const nombreMedico = turno.medico?.nombre ?? 'el médico asignado';
    return `El turno con el doctor ${nombreMedico}, con fecha: ${fecha}. Solo se puede cancelar con más de 1 hora de anticipación`;
  }

  async encontrarTurno(idTurno) {
    const turno = await turnoRepository.findById(idTurno)
    if (!turno) {
      throw new NotFoundError(`Turno ${idTurno} not found`)
    }
    return turno;
  }

  async verHistorialTurno(turnoId, user) {
    const turno = await this.encontrarTurno(turnoId);
    this.validarParticipanteDelTurno(turno, user);
    return turno.historialEstados
  }

  async buscarTurnos(filtrosParam) {
    const { pacienteId, ...otrosFiltros } = filtrosParam
    const paciente = await pacienteRepository.findById(pacienteId)
    if (!paciente) {
      throw new NotFoundError(`No existe paciente con id ${pacienteId}`)
    }
    
    const estado = otrosFiltros.estado || 'DISPONIBLE'
    const filtros = {
      ...otrosFiltros,
      estado,
      // Fuera de la búsqueda de disponibles, solo se puede ver los turnos propios del paciente
      ...(estado !== 'DISPONIBLE' ? { pacienteId } : {}),
      fechaDesde: (new Date(otrosFiltros?.fechaDesde).getTime() > new Date().getTime() ? otrosFiltros.fechaDesde : new Date().toString())
    }
    const projection = {
      medico: 1,
      fechaHora: 1,
      fechaHoraFin: 1,
      sede: 1,
      estado: 1,
      especialidades: 1,
      especialidad: 1,
      practica: 1,
      costo: 1,
    }

    const planPaciente = await planRepository.findById(paciente.plan)

    const coberturasPracticasRaw = planPaciente.coberturasPractica || [];
    const coberturasEspecialidadesRaw = planPaciente.coberturasEspecialidad || [];
    const dictPracticas = coberturasPracticasRaw.map(c => [c.practica.toString(), Number(c.porcentaje)]);
    const dictEspecialidades = coberturasEspecialidadesRaw.map(c => [c.especialidad.toString(), Number(c.porcentaje)]);

    const turnosFiltrados = await turnoRepository.findByFiltros(filtros, projection, dictPracticas, dictEspecialidades)


    const result = {
      turnos: [],
      total: turnosFiltrados.total,
      page: turnosFiltrados.page,
      limit: turnosFiltrados.limit
    }

    for (const turno of turnosFiltrados.items) {

      // El costo grabado en el turno al generarse es el precio de lista (sin ningún
      // paciente todavía); acá siempre se recalcula según el plan de quien busca.
      turno.costo = this.calcularCostoTurno(turno, planPaciente)

      turno.cobertura = this.calcularCobertura(turno)

      result.turnos.push(this.dtoResultadoBusqueda(turno))
    }

    return result
  }

  calcularCostoTurno(turno, planPaciente) {
    const practica = turno.practica
    const especialidad = turno.especialidad
    let costo = practica ? practica.costo * planPaciente.obtenerCoberturaPractica(practica).porcentaje : 0
    costo += especialidad ? especialidad.costoConsulta * planPaciente.obtenerCoberturaEspecialidad(especialidad).porcentaje : 0
    return costo
  }

  calcularCobertura(turno) {
    const practica = turno.practica
    const especialidad = turno.especialidad

    const baseCost = (practica ? practica.costo : 0) +
      (especialidad ? especialidad.costoConsulta : 0);

    const montoAPagar = turno.costo;
    let cobertura = NivelCobertura.SIN_COBERTURA;
    if (baseCost > 0) {
      if (montoAPagar === 0) {
        cobertura = NivelCobertura.TOTAL;
      } else if (montoAPagar < baseCost) {
        cobertura = NivelCobertura.PARCIAL;
      }
    }
    return cobertura
  }

  dtoResultadoBusqueda(turno) {
    const practica = turno.practica
    const especialidad = turno.especialidad
    return {
      turnoId: turno._id.toString(),
      medico: {
        id: turno.medico._id.toString(),
        nombre: turno.medico.nombre,
        especialidades: turno.medico.especialidades ? turno.medico.especialidades.map(id => id.toString()) : []
      },
      especialidad: especialidad ? {
        id: especialidad ? especialidad._id.toString() : null,
        nombre: especialidad.nombre,
        duracionTurnoEnMins: especialidad.duracionTurnoEnMins,
        costoConsulta: especialidad.costoConsulta
      } : null,
      practica: practica ? {
        id: practica ? practica._id.toString() : null,
        codigo: practica.codigo,
        nombre: practica.nombre,
        duracionTurnoEnMins: practica.duracionTurnoEnMins,
        costo: practica.costo
      } : null,
      sede: turno.sede ? {
        id:turno.sede._id.toString(),
        nombre: turno.sede.nombre,
        direccion: turno.sede.direccion
      } : null,
      fecha: turno.fechaHora,
      estado: turno.estado,
      cobertura: turno.cobertura,
      montoAPagar: turno.costo
    }
  }

  dtoResultadoBusquedaReservados(turno) {
    return {...this.dtoResultadoBusqueda(turno),
      paciente:{
        id: turno.paciente._id.toString(),
        nombre: turno.paciente.nombre,
        dni: turno.paciente.dni
      },
    }
  }
  
}
export const turnoService = new TurnoService();
