export class Usuario {
    static id_actual = -1;
    constructor(nombreUsuario, password){
        Usuario.id_actual++;
        this.id = (Usuario.id_actual).toString().padStart(6,'0');
        this.nombreUsuario = nombreUsuario;
        this.password = password;
    }
}