import { especialidadService } from "../services/especialidadService.js";

export const crear = async (req, res, next) => {
  try {
    const especialidad = await especialidadService.crear(req.body);
    res.status(201).json(especialidad);
  } catch (error) {
    next(error);
  }
};

export const getAll = async (req, res, next) => {
  try {
    const especialidades = await especialidadService.getAll();
    res.status(200).json(especialidades);
  } catch (error) {
    next(error);
  }
};

export const getById = async (req, res, next) => {
  try {
    const especialidad = await especialidadService.getById(req.params.id);
    res.status(200).json(especialidad);
  } catch (error) {
    next(error);
  }
};

export const actualizar = async (req, res, next) => {
  try {
    const especialidad = await especialidadService.actualizar(
      req.params.id,
      req.body,
    );
    res.status(200).json(especialidad);
  } catch (error) {
    next(error);
  }
};

export const eliminar = async (req, res, next) => {
  try {
    const resultado = await especialidadService.eliminar(req.params.id);
    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
};

export const getFiltradosPorBusqueda = async (req, res, next) => {
  try {
    const filtros = req.query;
    const result = await especialidadService.getFiltradosPorBusqueda(filtros);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}