import {NivelCobertura} from '../enums/NivelCobertura.js';
import { CoberturaEspecialidad } from './CoberturaEspecialidad.js';
import { CoberturaPractica } from './CoberturaPractica.js';

export class Plan {
  constructor(id, nombre, coberturasEspecialidad = [], coberturasPractica = []) {
    this.id = id;
    this.nombre = nombre;
    this.coberturasEspecialidad = coberturasEspecialidad;
    this.coberturasPractica = coberturasPractica;
  }

  obtenerCoberturaEspecialidad(especialidad) {
    if (!especialidad) return new CoberturaEspecialidad(null, NivelCobertura.SIN_COBERTURA, 1);
    const especialidadId = especialidad._id ? especialidad._id.toString() : especialidad.toString();
    const cobertura = this.coberturasEspecialidad.find(cobertura =>
      cobertura.especialidad.toString() === especialidadId
    );

    if (cobertura) {
      return cobertura;
    } else {
      return new CoberturaEspecialidad(especialidad, NivelCobertura.SIN_COBERTURA, 1);
    }
  }
  

  obtenerCoberturaPractica(practica) {
    if (!practica) return new CoberturaPractica(null, NivelCobertura.SIN_COBERTURA, 1);
    const practicaId = practica._id ? practica._id.toString() : practica.toString();
    const cobertura = this.coberturasPractica.find(cobertura =>
      cobertura.practica.toString() === practicaId
    );
   
    if (cobertura) {
      return cobertura;
    } else {
      return new CoberturaPractica(practica, NivelCobertura.SIN_COBERTURA, 1);
    }
  }
  
}