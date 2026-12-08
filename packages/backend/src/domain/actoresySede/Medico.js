export class Medico {
  static id_actual = -1;
  constructor(usuario, matricula, nombre, especialidades, practicas, disponibilidades, id = null) {
    this.id = id || Medico.id_actual.toString().padStart(6, "0");
    if (!id) {
      Medico.id_actual++;
    }
    this.usuario = usuario;
    this.matricula = matricula;
    this.nombre = nombre;
    this.especialidades = especialidades === null ? [] : especialidades;
    this.practicas = practicas === null ? [] : practicas;
    this.disponibilidades = disponibilidades === null ? [] : disponibilidades;
  }

  definirDisponibilidad(disponibilidad) {
    this.disponibilidades.push(disponibilidad);
  }
}
