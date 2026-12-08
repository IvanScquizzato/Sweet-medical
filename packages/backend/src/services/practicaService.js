import { practicaRepository } from "../repositories/PracticaRepository.js";
import { medicoRepository } from "../repositories/MedicoRepository.js";
import { turnoRepository } from "../repositories/TurnoRepository.js";
import { medicoService } from "./medicoService.js";
import { EstadoTurno } from "../domain/enums/EstadoTurno.js";
import { NotFoundError, ConflictError } from "../errors/AppError.js";

export class PracticaService {
  async crear(data) {
    const practica = await practicaRepository.exists({
      nombre: data.nombre,
    });
    if (practica) {
      throw new ConflictError("Ya existe una practica con ese nombre");
    }
    return await practicaRepository.create(data);
  }

  async getAll() {
    return await practicaRepository.find();
  }

  async getById(id) {
    const practica = await practicaRepository.findById(id);
    if (!practica) {
      throw new NotFoundError("Practica no encontrada");
    }
    return practica;
  }

  async actualizar(id, data) {
    const practicaVieja = await practicaRepository.findById(id);
    if (!practicaVieja) {
      throw new NotFoundError("Practica no encontrada");
    }
    const conflicto = await practicaRepository.exists({
      nombre: data.nombre,
      _id: { $ne: id },
    });
    if (conflicto) {
      throw new ConflictError("Ya existe otra practica con ese nombre");
    }

    const practicaNueva = await practicaRepository.create(data);

    const medicos = await medicoRepository.find({ practicas: id });
    for (const medico of medicos) {
      await medicoService.updateServicio(medico._id.toString(), id.toString(), {
        id: practicaNueva._id.toString(),
        tipo: "PRACTICA",
      });
    }

    const hayReservasActivas = await turnoRepository.exists({
      practica: id,
      estado: { $in: [EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO] },
    });

    if (hayReservasActivas) {
      return {
        actualizada: true,
        antiguaEliminada: false,
        practica: practicaNueva,
        mensaje:
          "Se cambiaron los turnos disponibles por la nueva practica, pero aún hay turnos reservados o confirmados con la versión anterior, por lo que no se eliminó. Se podrá eliminar cuando esos turnos se completen o cancelen.",
      };
    }

    await practicaRepository.delete(id);

    return {
      actualizada: true,
      antiguaEliminada: true,
      practica: practicaNueva,
      mensaje: "Practica actualizada correctamente.",
    };
  }

  async eliminar(id) {
    const practica = await practicaRepository.findById(id);
    if (!practica) {
      throw new NotFoundError("Practica no encontrada");
    }

    const medicos = await medicoRepository.find({ practicas: id });
    for (const medico of medicos) {
      await medicoService.removeServicio(medico._id.toString(), id.toString());
    }

    const hayReservasActivas = await turnoRepository.exists({
      practica: id,
      estado: { $in: [EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO] },
    });

    if (hayReservasActivas) {
      return {
        eliminada: false,
        mensaje:
          "Se eliminó la practica de los médicos y sus turnos disponibles asociados, pero no se pudo eliminar completamente porque aún hay turnos reservados o confirmados. Se podrá eliminar cuando se completen o cancelen.",
      };
    }

    await practicaRepository.delete(id);

    return {
      eliminada: true,
      mensaje: "Practica eliminada correctamente.",
    };
  }
  async getFiltradosPorBusqueda(filtros){
      const {search, field, practicaNombre,page = 1, pageSize = 10} = filtros
      const filtrosPractica = [{
      $match:{
        'medico.practicas.nombre':practicaNombre
      }
      
      }]
      return await practicaRepository.findByInclude(field, search,filtrosPractica, {page, pageSize})
    }
}

export const practicaService = new PracticaService();
