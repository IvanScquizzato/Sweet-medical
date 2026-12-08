export class Paciente {
    static id_actual = -1;
    constructor(usuario, dni, nombre, obraSocial, plan, id = null){
        this.id = id || (Paciente.id_actual).toString().padStart(6,'0');
        if (!id) {
            Paciente.id_actual++;
        }
        this.usuario = usuario;
        this.dni = dni;
        this.nombre = nombre;
        this.obraSocial = obraSocial;
        this.plan = plan;
    }
}
