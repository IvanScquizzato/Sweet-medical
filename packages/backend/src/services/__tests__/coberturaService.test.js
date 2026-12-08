import { expect, jest } from "@jest/globals";
import { coberturaService } from "../coberturaService.js";
import { pacienteRepository } from "../../repositories/PacienteRepository.js";
import { practicaRepository } from "../../repositories/PracticaRepository.js";
import { especialidadRepository } from "../../repositories/EspecialidadRepository.js";
import { planRepository } from "../../repositories/PlanRepository.js";
import { NivelCobertura } from "../../domain/enums/NivelCobertura.js";
import { NotFoundError } from "../../errors/AppError.js";

describe("CoberturaService", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("calcularCobertura", () => {
    test("debería lanzar NotFoundError si el paciente no existe", async () => {
      jest.spyOn(pacienteRepository, "findById").mockResolvedValue(null);

      await expect(
        coberturaService.calcularCobertura("p-123", "s-123", "especialidad")
      ).rejects.toThrow(NotFoundError);
    });

    test("debería lanzar NotFoundError si el plan no existe", async () => {
      jest.spyOn(pacienteRepository, "findById").mockResolvedValue({ plan: "plan-123" });
      jest.spyOn(planRepository, "findById").mockResolvedValue(null);

      await expect(
        coberturaService.calcularCobertura("p-123", "s-123", "especialidad")
      ).rejects.toThrow(NotFoundError);
    });

    test("debería calcular cobertura TOTAL (CUBIERTO) para una especialidad", async () => {
      const mockPaciente = { plan: "plan-123" };
      const mockEspecialidad = { _id: "esp-1", costoConsulta: 3000 };
      
      const mockPlan = {
        obtenerCoberturaEspecialidad: jest.fn().mockReturnValue({
          nivel: NivelCobertura.TOTAL,
          porcentaje: 0.0 // cubre el 100%, el paciente paga 0
        })
      };

      jest.spyOn(pacienteRepository, "findById").mockResolvedValue(mockPaciente);
      jest.spyOn(planRepository, "findById").mockResolvedValue(mockPlan);
      jest.spyOn(especialidadRepository, "findById").mockResolvedValue(mockEspecialidad);

      const result = await coberturaService.calcularCobertura("p-123", "esp-1", "especialidad");

      expect(pacienteRepository.findById).toHaveBeenCalledWith("p-123");
      expect(planRepository.findById).toHaveBeenCalledWith("plan-123");
      expect(especialidadRepository.findById).toHaveBeenCalledWith("esp-1");
      expect(mockPlan.obtenerCoberturaEspecialidad).toHaveBeenCalledWith(mockEspecialidad);

      expect(result).toEqual({
        estado: "TOTAL",
        montoAPagar: 0
      });
    });

    test("debería calcular cobertura PARCIAL (PARCIALMENTE_CUBIERTO) para una especialidad", async () => {
      const mockPaciente = { plan: "plan-123" };
      const mockEspecialidad = { _id: "esp-1", costoConsulta: 3000 };
      
      const mockPlan = {
        obtenerCoberturaEspecialidad: jest.fn().mockReturnValue({
          nivel: NivelCobertura.PARCIAL,
          porcentaje: 0.4 // cubre el 60%, el paciente paga el 40% (1200)
        })
      };

      jest.spyOn(pacienteRepository, "findById").mockResolvedValue(mockPaciente);
      jest.spyOn(planRepository, "findById").mockResolvedValue(mockPlan);
      jest.spyOn(especialidadRepository, "findById").mockResolvedValue(mockEspecialidad);

      const result = await coberturaService.calcularCobertura("p-123", "esp-1", "especialidad");

      expect(result).toEqual({
        estado: "PARCIAL",
        montoAPagar: 1200
      });
    });

    test("debería calcular cobertura SIN_COBERTURA (NO_CUBIERTO) para una especialidad", async () => {
      const mockPaciente = { plan: "plan-123" };
      const mockEspecialidad = { _id: "esp-1", costoConsulta: 3000 };
      
      const mockPlan = {
        obtenerCoberturaEspecialidad: jest.fn().mockReturnValue({
          nivel: NivelCobertura.SIN_COBERTURA,
          porcentaje: 1.0 // no cubre nada, el paciente paga el 100% (3000)
        })
      };

      jest.spyOn(pacienteRepository, "findById").mockResolvedValue(mockPaciente);
      jest.spyOn(planRepository, "findById").mockResolvedValue(mockPlan);
      jest.spyOn(especialidadRepository, "findById").mockResolvedValue(mockEspecialidad);

      const result = await coberturaService.calcularCobertura("p-123", "esp-1", "especialidad");

      expect(result).toEqual({
        estado: "SIN_COBERTURA",
        montoAPagar: 3000
      });
    });

    test("debería calcular cobertura PARCIAL (PARCIALMENTE_CUBIERTO) para una práctica", async () => {
      const mockPaciente = { plan: "plan-123" };
      const mockPractica = { _id: "prac-1", costo: 5000 };
      
      const mockPlan = {
        obtenerCoberturaPractica: jest.fn().mockReturnValue({
          nivel: NivelCobertura.PARCIAL,
          porcentaje: 0.3 // el paciente paga el 30% (1500)
        })
      };

      jest.spyOn(pacienteRepository, "findById").mockResolvedValue(mockPaciente);
      jest.spyOn(planRepository, "findById").mockResolvedValue(mockPlan);
      jest.spyOn(practicaRepository, "findById").mockResolvedValue(mockPractica);

      const result = await coberturaService.calcularCobertura("p-123", "prac-1", "practica");

      expect(pacienteRepository.findById).toHaveBeenCalledWith("p-123");
      expect(planRepository.findById).toHaveBeenCalledWith("plan-123");
      expect(practicaRepository.findById).toHaveBeenCalledWith("prac-1");
      expect(mockPlan.obtenerCoberturaPractica).toHaveBeenCalledWith(mockPractica);

      expect(result).toEqual({
        estado: "PARCIAL",
        montoAPagar: 1500
      });
    });

    test("debería lanzar NotFoundError si la especialidad no existe", async () => {
      const mockPaciente = { plan: "plan-123" };
      const mockPlan = {};

      jest.spyOn(pacienteRepository, "findById").mockResolvedValue(mockPaciente);
      jest.spyOn(planRepository, "findById").mockResolvedValue(mockPlan);
      jest.spyOn(especialidadRepository, "findById").mockResolvedValue(null);

      await expect(
        coberturaService.calcularCobertura("p-123", "esp-inexistente", "especialidad")
      ).rejects.toThrow(NotFoundError);
    });

    test("debería lanzar NotFoundError si la práctica no existe", async () => {
      const mockPaciente = { plan: "plan-123" };
      const mockPlan = {};

      jest.spyOn(pacienteRepository, "findById").mockResolvedValue(mockPaciente);
      jest.spyOn(planRepository, "findById").mockResolvedValue(mockPlan);
      jest.spyOn(practicaRepository, "findById").mockResolvedValue(null);

      await expect(
        coberturaService.calcularCobertura("p-123", "prac-inexistente", "practica")
      ).rejects.toThrow(NotFoundError);
    });

    test("debería lanzar un error genérico si el tipo de servicio es inválido", async () => {
      const mockPaciente = { plan: "plan-123" };
      const mockPlan = {};

      jest.spyOn(pacienteRepository, "findById").mockResolvedValue(mockPaciente);
      jest.spyOn(planRepository, "findById").mockResolvedValue(mockPlan);

      await expect(
        coberturaService.calcularCobertura("p-123", "s-123", "otro-tipo")
      ).rejects.toThrow("Tipo de servicio no soportado: otro-tipo");
    });
  });
});
