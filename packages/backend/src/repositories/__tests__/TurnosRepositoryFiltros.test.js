import { jest } from "@jest/globals";
import mongoose from 'mongoose';
import { turnoRepository } from '../TurnoRepository.js'; 

describe('TurnoRepository - findByFiltros', () => {

  let mockAggregate;

  beforeEach(() => {
    mockAggregate = jest.fn().mockResolvedValue([{
      turnos: [{ _id: 'turno1', estado: 'DISPONIBLE' }],
      cantidadTurnos: [{ total_turnos: 1 }]
    }]);

    turnoRepository.model = {
      aggregate: mockAggregate
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('debería retornar el formato correcto de paginación con items y total', async () => {
    const result = await turnoRepository.findByFiltros({});

    expect(result).toEqual({
      items: [{ _id: 'turno1', estado: 'DISPONIBLE' }],
      total: 1,
      page: 1, 
      limit: 10 
    });
  });

  test('debería retornar total 0 si no hay turnos', async () => {
    mockAggregate.mockResolvedValueOnce([{
      turnos: [],
      cantidadTurnos: []
    }]);

    const result = await turnoRepository.findByFiltros({});
    expect(result.total).toBe(0);
    expect(result.items).toEqual([]);
  });

  test('debería construir el $match inicial correctamente con filtros simples', async () => {
    const filtros = {
      medicoId: new mongoose.Types.ObjectId().toHexString(),
      sedeId: new mongoose.Types.ObjectId().toHexString(),
      estado: 'RESERVADO'
    };

    await turnoRepository.findByFiltros(filtros);

    expect(mockAggregate).toHaveBeenCalledTimes(1);
    const pipeline = mockAggregate.mock.calls[0][0];
    const matchStage = pipeline[0].$match;
    
    expect(matchStage.estado).toBe('RESERVADO');
    expect(matchStage.medico.toString()).toBe(filtros.medicoId);
    expect(matchStage.sede.toString()).toBe(filtros.sedeId);
  });

  test('debería agregar rangos de fecha al $match si se proveen', async () => {
    const filtros = {
      fechaDesde: '2023-01-01',
      fechaHasta: '2023-12-31'
    };

    await turnoRepository.findByFiltros(filtros);
    const pipeline = mockAggregate.mock.calls[0][0];
    const matchStage = pipeline[0].$match;

    expect(matchStage.fechaHora).toEqual({
      $gte: new Date('2023-01-01'),
      $lte: new Date('2023-12-31')
    });
  });

  test('debería filtrar tempranamente por especialidadId en el root de la query', async () => {
    // NUEVO: Ahora el match se hace en el paso 0 ya que la especialidad está en el schema de Turno
    const filtros = {
      especialidadId: new mongoose.Types.ObjectId().toHexString()
    };

    await turnoRepository.findByFiltros(filtros);
    const pipeline = mockAggregate.mock.calls[0][0];

    const matchStage = pipeline[0].$match;

    expect(matchStage.especialidad).toBeDefined();
    expect(matchStage.especialidad.toString()).toBe(filtros.especialidadId);
  });

  test('debería calcular el $skip y $limit correctamente en el $facet', async () => {
    const filtros = {
      page: 3,
      limit: 5
    };

    await turnoRepository.findByFiltros(filtros);
    const pipeline = mockAggregate.mock.calls[0][0];
    
    const facetStage = pipeline.find(stage => stage.$facet);
    const turnosFacet = facetStage.$facet.turnos;

    expect(turnosFacet).toContainEqual({ $skip: 10 });
    expect(turnosFacet).toContainEqual({ $limit: 5 });
  });

  test('debería agregar el $project dentro de $facet si se envía projection', async () => {
    const filtros = {};
    const projection = { fechaHora: 1, estado: 1 };

    await turnoRepository.findByFiltros(filtros, projection);
    
    const pipeline = mockAggregate.mock.calls[0][0];
    const facetStage = pipeline.find(stage => stage.$facet);
    
    expect(facetStage.$facet.turnos).toContainEqual({ $project: projection });
  });
});