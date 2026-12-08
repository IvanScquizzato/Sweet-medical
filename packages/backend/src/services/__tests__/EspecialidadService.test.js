import { expect, jest } from "@jest/globals";
import { especialidadService } from "../especialidadService.js";
import { especialidadRepository } from "../../repositories/EspecialidadRepository.js";
import { medicoRepository } from "../../repositories/MedicoRepository.js";
import { turnoRepository } from "../../repositories/TurnoRepository.js";
import { NotFoundError, ConflictError } from "../../errors/AppError.js";

describe("EspecialidadService", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("crear", () => {
    test("debería crear una especialidad si no existe", async () => {
      jest.spyOn(especialidadRepository, "exists").mockResolvedValue(false);
      jest.spyOn(especialidadRepository, "create").mockResolvedValue({
        _id: "123",
        nombre: "Cardiología",
        duracionTurnoEnMins: 30,
        costoConsulta: 5000,
      });

      const result = await especialidadService.crear({
        nombre: "Cardiología",
        duracionTurnoEnMins: 30,
        costoConsulta: 5000,
      });

      expect(especialidadRepository.exists).toHaveBeenCalledWith({
        nombre: "Cardiología",
      });
      expect(especialidadRepository.create).toHaveBeenCalled();
      expect(result.nombre).toBe("Cardiología");
    });

    test("debería lanzar ConflictError si ya existe una especialidad con ese nombre", async () => {
      jest.spyOn(especialidadRepository, "exists").mockResolvedValue(true);
      const spyCreate = jest.spyOn(especialidadRepository, "create");

      await expect(especialidadService.crear({ nombre: "Cardiología" })).rejects.toThrow(ConflictError);

      expect(spyCreate).not.toHaveBeenCalled();
    });
  });

  describe("getAll", () => {
    test("debería retornar todas las especialidades", async () => {
      jest
        .spyOn(especialidadRepository, "find")
        .mockResolvedValue([{ nombre: "Cardiología" }, { nombre: "Dermatología" }]);

      const result = await especialidadService.getAll();

      expect(especialidadRepository.find).toHaveBeenCalled();
      expect(result).toHaveLength(2);
    });
  });

  describe("getById", () => {
    test("debería retornar la especialidad si existe", async () => {
      jest.spyOn(especialidadRepository, "findById").mockResolvedValue({
        _id: "123",
        nombre: "Cardiología",
      });

      const result = await especialidadService.getById("123");

      expect(especialidadRepository.findById).toHaveBeenCalledWith("123");
      expect(result.nombre).toBe("Cardiología");
    });

    test("debería lanzar NotFoundError si no existe", async () => {
      jest.spyOn(especialidadRepository, "findById").mockResolvedValue(null);

      await expect(especialidadService.getById("inexistente")).rejects.toThrow(NotFoundError);
    });
  });

  describe("actualizar", () => {
    test("debería actualizar la especialidad si existe", async () => {
      jest.spyOn(especialidadRepository, "findById").mockResolvedValue({ _id: "123" });
      jest.spyOn(especialidadRepository, "exists").mockResolvedValue(false);
      jest.spyOn(especialidadRepository, "create").mockResolvedValue({
        _id: "456",
        nombre: "Cardiología actualizada",
      });
      jest.spyOn(especialidadRepository, "delete").mockResolvedValue(true);
      jest.spyOn(medicoRepository, "find").mockResolvedValue([]);
      jest.spyOn(turnoRepository, "exists").mockResolvedValue(false);

      const result = await especialidadService.actualizar("123", {
        nombre: "Cardiología actualizada",
      });

      expect(especialidadRepository.create).toHaveBeenCalledWith({
        nombre: "Cardiología actualizada",
      });
      expect(result.especialidad.nombre).toBe("Cardiología actualizada");
    });

    test("debería lanzar NotFoundError si no existe", async () => {
      jest.spyOn(especialidadRepository, "findById").mockResolvedValue(null);

      await expect(especialidadService.actualizar("inexistente", {})).rejects.toThrow(NotFoundError);
    });
  });

  describe("eliminar", () => {
    test("debería eliminar la especialidad si existe", async () => {
      jest.spyOn(especialidadRepository, "findById").mockResolvedValue({ _id: "123" });
      jest.spyOn(especialidadRepository, "delete").mockResolvedValue(true);
      jest.spyOn(medicoRepository, "find").mockResolvedValue([]);
      jest.spyOn(turnoRepository, "exists").mockResolvedValue(false);

      await especialidadService.eliminar("123");

      expect(especialidadRepository.delete).toHaveBeenCalledWith("123");
    });

    test("debería lanzar NotFoundError si no existe", async () => {
      jest.spyOn(especialidadRepository, "findById").mockResolvedValue(null);

      await expect(especialidadService.eliminar("inexistente")).rejects.toThrow(NotFoundError);
    });
  });
});
