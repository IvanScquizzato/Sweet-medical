export class Sede{
    static id_actual = -1;
    constructor(nombre, direccion){
        Sede.id_actual ++;
        this.id = (Sede.id_actual).toString().padStart(6,'0');
        this.nombre = nombre
        this.direccion = direccion
    }
}