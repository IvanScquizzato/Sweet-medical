import { expect, jest } from '@jest/globals';
import mongoose from 'mongoose';
import { turnoService } from '../TurnoService.js'; 
import { pacienteRepository } from '../../repositories/PacienteRepository.js';
import { turnoRepository } from '../../repositories/TurnoRepository.js';
import { planRepository } from '../../repositories/PlanRepository.js';
import { NotFoundError } from '../../errors/AppError.js'; 

describe('TurnoService - buscarTurnos (Test Unitario)', () => {

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('debería formatear correctamente el JSON y calcular los costos (Happy Path)', async () => {
    const pacienteId = new mongoose.Types.ObjectId();
    const planId = new mongoose.Types.ObjectId();
    const turnoId = new mongoose.Types.ObjectId();
    const medicoId = new mongoose.Types.ObjectId();
    const practicaId = new mongoose.Types.ObjectId();
    const especialidadId = new mongoose.Types.ObjectId();
    const sedeId = new mongoose.Types.ObjectId();
    const fechaTest = new Date('2025-10-10T15:00:00.000Z');

    jest.spyOn(pacienteRepository, 'findById').mockResolvedValue({
        _id: pacienteId,
        plan: planId
    });

    // Mock del repository reflejando el nuevo esquema poblado (unwind)
    jest.spyOn(turnoRepository, 'findByFiltros').mockResolvedValue({
        total: 1,
        page: 1,
        limit: 10,
        items: [{
        _id: turnoId,
        fechaHora: fechaTest,
        estado: 'DISPONIBLE',
        sede: sedeId,
        practica: {
          _id: practicaId,
          codigo: 'DERM-01',
          nombre: 'Biopsia de piel',
          duracionTurnoEnMins: 45,
          costo: 5000
        },
        especialidad: {
          _id: especialidadId,
          nombre: 'Dermatología',
          duracionTurnoEnMins: 30,
          costoConsulta: 2000,
          costo: 2000 // Agregado para compatibilidad con la suma directa
        },
        medico: {
          _id: medicoId,
          nombre: 'Dr. House',
          especialidades: [especialidadId]
        }
      }]
    });
   
    jest.spyOn(planRepository, 'findById').mockResolvedValue({
        _id: planId,
        obtenerCoberturaPractica: jest.fn().mockReturnValue({ porcentaje: 0.2 }),
        obtenerCoberturaEspecialidad: jest.fn().mockReturnValue({ porcentaje: 0.5 })
    });

    const result = await turnoService.buscarTurnos({ pacienteId: pacienteId.toString() });

    expect(pacienteRepository.findById).toHaveBeenCalledWith(pacienteId.toString());
    expect(turnoRepository.findByFiltros).toHaveBeenCalledWith(
      expect.objectContaining({ 
        estado: 'DISPONIBLE' 
      }), 
      expect.any(Object), 
      expect.any(Object),
      expect.any(Object)
    );
    expect(planRepository.findById).toHaveBeenCalledWith(planId);

    expect(result.total).toBe(1);
    expect(result.page).toBe(1);
    expect(result.limit).toBe(10);

    const turnoProcesado = result.turnos[0];
    
    // Validación de formato según dtoResultadoBusqueda()
    expect(turnoProcesado.turnoId).toBe(turnoId.toString());
    expect(turnoProcesado.medico).toEqual({
      id: medicoId.toString(),
      nombre: 'Dr. House',
      especialidades: [especialidadId.toString()]
    });
    expect(turnoProcesado.practica).toEqual({
      id: practicaId.toString(),
      codigo: 'DERM-01',
      nombre: 'Biopsia de piel',
      duracionTurnoEnMins: 45,
      costo: 5000
    });
    expect(turnoProcesado.especialidad).toEqual({
      id: especialidadId.toString(),
      nombre: 'Dermatología',
      duracionTurnoEnMins: 30,
      costoConsulta: 2000
    });
    expect(turnoProcesado.estado).toBe('DISPONIBLE');
    expect(turnoProcesado.fecha).toEqual(fechaTest);
    expect(turnoProcesado.sede.id).toBe(sedeId.toString());
    // Cobertura es un string del enum NivelCobertura
    expect(turnoProcesado.cobertura).toBe('PARCIAL');
    // montoAPagar: practica.costo * 0.2 + especialidad.costoConsulta * 0.5 = 1000 + 1000 = 2000
    expect(turnoProcesado.montoAPagar).toBe(2000);
  });

  test('debería arrojar un error (NotFoundError) si el paciente no existe', async () => {
    jest.spyOn(pacienteRepository, 'findById').mockResolvedValue(null);

    const spyTurnos = jest.spyOn(turnoRepository, 'findByFiltros');
    const spyPlanes = jest.spyOn(planRepository, 'findById');

    const fakeId = 'id-inexistente';

    await expect(turnoService.buscarTurnos({ pacienteId: fakeId }))
      .rejects
      .toThrow(NotFoundError);

    expect(spyTurnos).not.toHaveBeenCalled();
    expect(spyPlanes).not.toHaveBeenCalled();
  });
});