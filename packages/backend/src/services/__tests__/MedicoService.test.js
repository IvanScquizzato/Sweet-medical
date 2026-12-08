import { expect, jest } from "@jest/globals";
import { medicoService } from "../medicoService.js";
import { medicoRepository } from "../../repositories/MedicoRepository.js";
import { turnoGeneratorJob } from "../../jobs/turnoGeneratorJob.js";
import { ConflictError, NotFoundError, UnprocessableEntityError } from "../../errors/AppError.js";

describe("MedicoService", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("defineDisponibilidad", () => {
    test("debería guardar disponibilidad y disparar generación de turnos", async () => {
      jest.spyOn(medicoRepository, "findById").mockResolvedValue({ disponibilidades: [] });
      jest.spyOn(medicoRepository, "update").mockResolvedValue({});
      jest.spyOn(turnoGeneratorJob, "regenerarTurnos").mockImplementation(() => {});

      const disponibilidad = [{ diaSemana: "LUNES", horaDesde: "09:00", horaHasta: "12:00" }];
      const result = await medicoService.defineDisponibilidad("medico1", disponibilidad);

      expect(medicoRepository.update).toHaveBeenCalled();
      expect(turnoGeneratorJob.regenerarTurnos).toHaveBeenCalledWith("medico1");
      expect(result.message).toBeDefined();
    });

    test("debería lanzar ConflictError si el médico ya tiene disponibilidad", async () => {
      jest.spyOn(medicoRepository, "findById").mockResolvedValue({
        disponibilidades: [{ diaSemana: "LUNES", horaDesde: "09:00", horaHasta: "12:00" }],
      });
      jest.spyOn(medicoRepository, "update").mockResolvedValue({});

      await expect(
        medicoService.defineDisponibilidad("medico1", [
          { diaSemana: "MARTES", horaDesde: "09:00", horaHasta: "12:00" },
        ]),
      ).rejects.toThrow(ConflictError);

      expect(medicoRepository.update).not.toHaveBeenCalled();
    });

    test("debería lanzar UnprocessableEntityError si el día es inválido", async () => {
      jest.spyOn(medicoRepository, "findById").mockResolvedValue({ disponibilidades: [] });

      await expect(
        medicoService.defineDisponibilidad("medico1", [
          { diaSemana: "FUNDAY", horaDesde: "09:00", horaHasta: "12:00" },
        ]),
      ).rejects.toThrow(UnprocessableEntityError);

      expect(medicoRepository.update).not.toHaveBeenCalled();
    });
  });

  describe("updateDisponibilidad", () => {
    test("debería actualizar disponibilidad y disparar regeneración de turnos", async () => {
      jest.spyOn(medicoRepository, "update").mockResolvedValue({});
      jest.spyOn(turnoGeneratorJob, "regenerarTurnos").mockImplementation(() => {});

      const disponibilidad = [{ diaSemana: "MARTES", horaDesde: "14:00", horaHasta: "18:00" }];
      const result = await medicoService.updateDisponibilidad("medico1", disponibilidad);

      expect(medicoRepository.update).toHaveBeenCalled();
      expect(turnoGeneratorJob.regenerarTurnos).toHaveBeenCalledWith("medico1");
      expect(result.message).toBeDefined();
    });

    test("debería lanzar UnprocessableEntityError si el día es inválido", async () => {
      await expect(
        medicoService.updateDisponibilidad("medico1", [
          { diaSemana: "SABADOX", horaDesde: "09:00", horaHasta: "12:00" },
        ]),
      ).rejects.toThrow(UnprocessableEntityError);

      expect(medicoRepository.update).not.toHaveBeenCalled();
    });
  });

  describe("getDisponibilidad", () => {
    test("debería retornar las disponibilidades del médico", async () => {
      const disponibilidades = [
        { diaSemana: "LUNES", horaDesde: "09:00", horaHasta: "12:00" },
        { diaSemana: "MIERCOLES", horaDesde: "14:00", horaHasta: "18:00" },
      ];
      jest.spyOn(medicoRepository, "findMedicoWithDisponibilidades").mockResolvedValue({
        _id: "medico1",
        disponibilidades,
      });

      const result = await medicoService.getDisponibilidad("medico1");

      expect(medicoRepository.findMedicoWithDisponibilidades).toHaveBeenCalledWith("medico1");
      expect(result.dias).toHaveLength(2);
    });

    test("debería lanzar NotFoundError si el médico no existe", async () => {
      jest.spyOn(medicoRepository, "findMedicoWithDisponibilidades").mockResolvedValue(null);

      await expect(medicoService.getDisponibilidad("inexistente")).rejects.toThrow(NotFoundError);
    });
  });
});
