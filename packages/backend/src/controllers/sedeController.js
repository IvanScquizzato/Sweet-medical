import { sedeService } from "../services/sedeService.js";


export const getAll = async (req, res, next) => {
  try {
    const sedes = await sedeService.getAll();
    res.status(200).json(sedes);
  } catch (error) {
    next(error);
  }
};
export const getFiltradosPorBusqueda = async (req, res, next) => {
  try {
    const filtros = req.query;
    const result = await sedeService.getFiltradosPorBusqueda(filtros);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}