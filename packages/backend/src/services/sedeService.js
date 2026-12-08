import { sedeRepository } from "../repositories/SedeRepository.js";

export class SedeService{
    async getAll() {
        return await sedeRepository.find();
      }
    async getFiltradosPorBusqueda(filtros){
        const {search, field, page = 1, pageSize = 10} = filtros
        const filtrosSede = []
        return await sedeRepository.findByInclude(field, search, filtrosSede,{page, pageSize})
    }
}
export const sedeService = new SedeService();