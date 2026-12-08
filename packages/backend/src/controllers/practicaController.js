import { practicaService } from "../services/practicaService.js";

export const crear = async (req, res, next) => {
  try {
    const practica = await practicaService.crear(req.body);
    res.status(201).json(practica);
  } catch (error) {
    next(error);
  }
};

export const getAll = async (req, res, next) => {
  try {
    const practicas = await practicaService.getAll();
    res.status(200).json(practicas);
  } catch (error) {
    next(error);
  }
};

export const getById = async (req, res, next) => {
  try {
    const practica = await practicaService.getById(req.params.id);
    res.status(200).json(practica);
  } catch (error) {
    next(error);
  }
};

export const actualizar = async (req, res, next) => {
  try {
    const practica = await practicaService.actualizar(req.params.id, req.body);
    res.status(200).json(practica);
  } catch (error) {
    next(error);
  }
};

export const eliminar = async (req, res, next) => {
  try {
    const resultado = await practicaService.eliminar(req.params.id);
    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
};

export const getFiltradosPorBusqueda = async (req, res, next) => {
  try {
    const filtros = req.query;
    const result = await practicaService.getFiltradosPorBusqueda(filtros);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}