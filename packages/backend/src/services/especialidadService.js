import { especialidadRepository } from "../repositories/EspecialidadRepository.js";
import { medicoRepository } from "../repositories/MedicoRepository.js";
import { turnoRepository } from "../repositories/TurnoRepository.js";
import { medicoService } from "./medicoService.js";
import { EstadoTurno } from "../domain/enums/EstadoTurno.js";
import { NotFoundError, ConflictError } from "../errors/AppError.js";

export class EspecialidadService {
  async crear(data) {
    const especialidad = await especialidadRepository.exists({
      nombre: data.nombre,
    });
    if (especialidad) {
      throw new ConflictError("Ya existe una especialidad con ese nombre");
    }
    return await especialidadRepository.create(data);
  }

  async getAll() {
    return await especialidadRepository.find();
  }

  async getById(id) {
    const especialidad = await especialidadRepository.findById(id);
    if (!especialidad) {
      throw new NotFoundError("Especialidad no encontrada");
    }
    return especialidad;
  }

  async actualizar(id, data) {
    const especialidadVieja = await especialidadRepository.findById(id);
    if (!especialidadVieja) {
      throw new NotFoundError("Especialidad no encontrada");
    }

    const conflicto = await especialidadRepository.exists({
      nombre: data.nombre,
      _id: { $ne: id },
    });
    if (conflicto) {
      throw new ConflictError("Ya existe otra especialidad con ese nombre");
    }

    const especialidadNueva = await especialidadRepository.create(data);

    const medicos = await medicoRepository.find({ especialidades: id });
    for (const medico of medicos) {
      await medicoService.updateServicio(medico._id.toString(), id.toString(), {
        id: especialidadNueva._id.toString(),
        tipo: "ESPECIALIDAD",
      });
    }

    const hayReservasActivas = await turnoRepository.exists({
      especialidad: id,
      estado: { $in: [EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO] },
    });

    if (hayReservasActivas) {
      return {
        actualizada: true,
        antiguaEliminada: false,
        especialidad: especialidadNueva,
        mensaje:
          "Se cambiaron los turnos disponibles por la nueva especialidad, pero aún hay turnos reservados o confirmados con la versión anterior, por lo que no se eliminó. Se podrá eliminar cuando esos turnos se completen o cancelen.",
      };
    }

    await especialidadRepository.delete(id);

    return {
      actualizada: true,
      antiguaEliminada: true,
      especialidad: especialidadNueva,
      mensaje: "Especialidad actualizada correctamente.",
    };
  }

  async eliminar(id) {
    const especialidad = await especialidadRepository.findById(id);
    if (!especialidad) {
      throw new NotFoundError("Especialidad no encontrada");
    }

    const medicos = await medicoRepository.find({ especialidades: id });
    for (const medico of medicos) {
      await medicoService.removeServicio(medico._id.toString(), id.toString());
    }

    const hayReservasActivas = await turnoRepository.exists({
      especialidad: id,
      estado: { $in: [EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO] },
    });

    if (hayReservasActivas) {
      return {
        eliminada: false,
        mensaje:
          "Se eliminó la especialidad de los médicos y sus turnos disponibles asociados, pero no se pudo eliminar completamente porque aún hay turnos reservados o confirmados. Se podrá eliminar cuando se completen o cancelen.",
      };
    }

    await especialidadRepository.delete(id);

    return {
      eliminada: true,
      mensaje: "Especialidad eliminada correctamente.",
    };
  }
  async getFiltradosPorBusqueda(filtros){
    const {search, field, page = 1, pageSize = 10} = filtros
    const filtrosEspecialidad = []
    return await especialidadRepository.findByInclude(field, search, filtrosEspecialidad,{page, pageSize})
  }
}

export const especialidadService = new EspecialidadService();
