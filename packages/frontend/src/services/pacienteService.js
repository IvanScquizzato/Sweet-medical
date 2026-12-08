import { apiClient } from './apiClient.js';

export const getHistorialTurnosPaciente = async (IdRolDeUsuario, DNIpaciente, filtros) => {
    const esMedico = DNIpaciente? true: false //Si se envia el DNI, el IdRoldeUsuario tiene el idDelMedico, de lo contrario tendra el Id del paciente
    const params = new URLSearchParams();

    if (filtros.medicoNombre) {
        params.append("medicoNombre", filtros.medicoNombre);
    }
    if (filtros.especialidadNombre) {
        params.append("especialidadNombre", filtros.especialidadNombre);
    }
    if (filtros.practicaNombre) {
        params.append("practicaNombre", filtros.practicaNombre);
    }
    if (filtros.sedeNombre) {
        params.append("sedeNombre", filtros.sedeNombre);
    }
    if (filtros.estado) {
        params.append("estado", filtros.estado);
    }
    if (filtros.sortOrder) {
        params.append("sortOrder", filtros.sortOrder);
    }
    if (filtros.page) {
        params.append("page", filtros.page);
    }
    params.append("limit", filtros.limit || 9);
    if (filtros.fechaDesde) {
        params.append("fechaDesde", filtros.fechaDesde);
    }
    if (filtros.fechaHasta) {
        params.append("fechaHasta", filtros.fechaHasta);
    }



    let dir
    if(esMedico){
        const paciente = await getPacienteByDNI(DNIpaciente);
        
        if (!paciente) {
            throw new Error('No se encontro Paciente, verifique que DNI sea correcto');
        }
        dir = `/medicos/${IdRolDeUsuario}/pacientes/${paciente._id}/turnos?${params.toString()}`
    }
    else{
        dir = `/pacientes/${IdRolDeUsuario}/historial?${params.toString()}`
    }



    try {
        const response = await apiClient(dir);

        if (!response.ok) {
            if (response.status === 404) {
                throw new Error('No se encontro Paciente, verifique que DNI sea correcto');
            }
            throw new Error('Ocurrio un error interno, intente de nuevo mas tarde');
        }

        return await response.json();
    } catch (err) {
        console.log('Error En getHistorialTurnosPaciente: ' + err);
        if (err instanceof Error && err.message) {
            throw err;
        }
        throw new Error('Ocurrio un error interno, intente de nuevo mas tarde');
    }
}
 
 
export const getPacienteByDNI = async (dni) => {
    try {
        const response = await apiClient(`/pacientes/${dni}`);
        if (!response.ok) {
            if (response.status === 404) {
                throw new Error('No se encontro Paciente, verifique que DNI sea correcto');
            }
            throw new Error('Ocurrio un error interno, intente de nuevo mas tarde');
        }

        return await response.json();
    } catch (err) {
        console.log('Error En getPacienteByDNI: ' + err);
        if (err instanceof Error && err.message) {
            throw err;
        }
        throw new Error('Ocurrio un error interno, intente de nuevo mas tarde');
    }
}
