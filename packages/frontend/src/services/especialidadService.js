import { apiClient } from './apiClient.js';

export const getEspecialidades = async ()=>{
    const respuesta = await apiClient('/especialidades')
    const respuestaJson = await respuesta.json()
    return  respuestaJson
    }

export const getEspecialidadesSearch = async (search, field, filtros, page) => {
    const params = new URLSearchParams();

    if (search) {
        params.append("search", search);
    }
    if (field) {
        params.append("field", field);
    }
    if(page){
        params.append("page", page)
    }
    try{
        const respuesta = await apiClient(`/especialidades/filtradosPorBusqueda?${params.toString()}`)
        const respuestaJson = await respuesta.json()
        return  respuestaJson
    }
    catch{
        return null
    }
    
}
