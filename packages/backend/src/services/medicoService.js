import { DiaSemana } from "../domain/enums/DiaSemana.js";
import { turnoGeneratorJob } from "../jobs/turnoGeneratorJob.js";
import { medicoRepository } from "../repositories/MedicoRepository.js";
import { UnprocessableEntityError, ConflictError, NotFoundError } from "../errors/AppError.js";

export class MedicoService {
  async getAll() {
    return await medicoRepository.find();
  }
  
  async defineDisponibilidad(medicoId, disponibilidadBody) {
    const medico = await medicoRepository.findById(medicoId);
    if (!medico) {
      throw new NotFoundError(`No existe médico con el ID: ${medicoId}`);
    }
    if (medico.disponibilidades?.length > 0) {
      throw new ConflictError(
        "El médico ya tiene disponibilidad definida. Use updateDisponibilidad para modificarla.",
      );
    }
    return await this.updateDisponibilidad(medicoId, disponibilidadBody);
  }

  async updateDisponibilidad(medicoId, disponibilidadBody) {
    const diasValidos = Object.values(DiaSemana);
    for (const disponibilidad of disponibilidadBody) {
      if (!diasValidos.includes(disponibilidad.diaSemana)) {
        throw new UnprocessableEntityError("Día inválido: " + disponibilidad.diaSemana);
      }
    }
    if(new Set(disponibilidadBody.map(d=>d.diaSemana)).size < disponibilidadBody.length){
      throw new UnprocessableEntityError("Disponibilidad duplicada");
    }
    await medicoRepository.update(medicoId, {
      disponibilidades: disponibilidadBody,
    });

    turnoGeneratorJob.regenerarTurnos(medicoId);

    return {
      message: "Disponibilidad actualizada. Regenerando turnos disponibles en background.",
    };
  }

  async getDisponibilidad(medicoId) {
    const medico = await medicoRepository.findMedicoWithDisponibilidades(medicoId);
    if (!medico) {
      throw new NotFoundError(`No existe médico con el ID: ${medicoId}`);
    }
    return { dias: medico.disponibilidades || [] };
  }

  async addServicio(medicoId, servicioData) {
    const medico = await medicoRepository.findById(medicoId);
    if (!medico) {
      throw new NotFoundError(`No existe médico con el ID: ${medicoId}`);
    }
    console.log(servicioData.tipo)
    if (servicioData.tipo === "ESPECIALIDAD") {
      medico.especialidades = medico.especialidades || [];
      medico.especialidades.push(servicioData.id);
    } else if (servicioData.tipo === "PRACTICA") {
      medico.practicas = medico.practicas || [];
      medico.practicas.push(servicioData.id);
    }

    await medicoRepository.update(medicoId, {
      especialidades: medico.especialidades,
      practicas: medico.practicas,
    });
    turnoGeneratorJob.regenerarTurnos(medicoId);
    return { id: servicioData.id, tipo: servicioData.tipo };
  }

  async updateServicio(medicoId, servicioId, servicioData) {
    const medico = await medicoRepository.findById(medicoId);
    if (!medico) {
      throw new NotFoundError(`No existe médico con el ID: ${medicoId}`);
    }

    let lista;
    if (servicioData.tipo === "ESPECIALIDAD") {
      lista = medico.especialidades || [];
    } else if (servicioData.tipo === "PRACTICA") {
      lista = medico.practicas || [];
    } else {
      throw new UnprocessableEntityError(`Tipo de servicio inválido: ${servicioData.tipo}`);
    }

    const index = lista.findIndex((servicio) => servicio.toString() === servicioId);
    if (index === -1) {
      throw new NotFoundError(`El médico no tiene el servicio con ID: ${servicioId}`);
    }

    lista[index] = servicioData.id;

    await medicoRepository.update(medicoId, {
      especialidades: medico.especialidades,
      practicas: medico.practicas,
    });

    turnoGeneratorJob.regenerarTurnos(medicoId); //elimina los turnos Disponibles de la especialidad reemplazada

    return { id: servicioData.id, tipo: servicioData.tipo };
  }

  async getServiciosDeMedico(medicoId){
    const medico = await medicoRepository.findServiciosByMedicoId(medicoId);
    if (!medico) {
      throw new NotFoundError(`No existe médico con el ID: ${medicoId}`);
    }
    return {
      especialidades:medico.especialidades,
      practicas:medico.practicas
    }
  }

  async removeServicio(medicoId, servicioId) {
    const medico = await medicoRepository.findById(medicoId);
    if (!medico) {
      throw new NotFoundError(`No existe médico con el ID: ${medicoId}`);
    }

    medico.especialidades = (medico.especialidades || []).filter(
      (especialidad) => especialidad.toString() !== servicioId,
    );
    medico.practicas = (medico.practicas || []).filter((practica) => practica.toString() !== servicioId);

    await medicoRepository.update(medicoId, {
      especialidades: medico.especialidades,
      practicas: medico.practicas,
    });

    turnoGeneratorJob.regenerarTurnos(medicoId); //elimina los turnos Disponibles de la especialidad eliminada

    return true;
  }
  async getFiltradosPorBusqueda(filtros){
    const {search, field,especialidadNombre, practicaNombre, page = 1, pageSize = 10} = filtros
    let filtroMedico = []
    if(especialidadNombre){
       filtroMedico.push( {
      $match:{
        'especialidades.nombre':especialidadNombre
      }
    })
    }
    if(practicaNombre){
      filtroMedico.push( {
      $match:{
        'practicas.nombre':practicaNombre
      }
    })
    }
   
    return await medicoRepository.findByInclude(field, search, filtroMedico ,{page, pageSize})
  }
}

export const medicoService = new MedicoService();
