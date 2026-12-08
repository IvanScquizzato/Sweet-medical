import { expect, jest } from "@jest/globals";
import { practicaService } from "../practicaService.js";
import { practicaRepository } from "../../repositories/PracticaRepository.js";
import { medicoRepository } from "../../repositories/MedicoRepository.js";
import { turnoRepository } from "../../repositories/TurnoRepository.js";
import { NotFoundError, ConflictError } from "../../errors/AppError.js";
describe("PracticaService", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("crear", () => {
    test("debería crear una práctica si no existe", async () => {
      jest.spyOn(practicaRepository, "exists").mockResolvedValue(false);
      jest.spyOn(practicaRepository, "create").mockResolvedValue({
        _id: "123",
        codigo: "DERM-01",
        nombre: "Biopsia de piel",
        duracionTurnoEnMins: 45,
        costo: 5000,
      });

      const result = await practicaService.crear({
        codigo: "DERM-01",
        nombre: "Biopsia de piel",
        duracionTurnoEnMins: 45,
        costo: 5000,
      });

      expect(practicaRepository.exists).toHaveBeenCalledWith({
        nombre: "Biopsia de piel",
      });
      expect(practicaRepository.create).toHaveBeenCalled();
      expect(result.nombre).toBe("Biopsia de piel");
    });

    test("debería lanzar ConflictError si ya existe una práctica con ese nombre", async () => {
      jest.spyOn(practicaRepository, "exists").mockResolvedValue(true);
      const spyCreate = jest.spyOn(practicaRepository, "create");

      await expect(practicaService.crear({ nombre: "Biopsia de piel" })).rejects.toThrow(ConflictError);

      expect(spyCreate).not.toHaveBeenCalled();
    });
  });

  describe("getAll", () => {
    test("debería retornar todas las prácticas", async () => {
      jest
        .spyOn(practicaRepository, "find")
        .mockResolvedValue([{ nombre: "Biopsia de piel" }, { nombre: "Electrocardiograma" }]);

      const result = await practicaService.getAll();

      expect(practicaRepository.find).toHaveBeenCalled();
      expect(result).toHaveLength(2);
    });
  });

  describe("getById", () => {
    test("debería retornar la práctica si existe", async () => {
      jest.spyOn(practicaRepository, "findById").mockResolvedValue({
        _id: "123",
        nombre: "Biopsia de piel",
      });

      const result = await practicaService.getById("123");

      expect(practicaRepository.findById).toHaveBeenCalledWith("123");
      expect(result.nombre).toBe("Biopsia de piel");
    });

    test("debería lanzar NotFoundError si no existe", async () => {
      jest.spyOn(practicaRepository, "findById").mockResolvedValue(null);

      await expect(practicaService.getById("inexistente")).rejects.toThrow(NotFoundError);
    });
  });

  describe("actualizar", () => {
    test("debería actualizar la práctica si existe", async () => {
      jest.spyOn(practicaRepository, "findById").mockResolvedValue({ _id: "123" });
      jest.spyOn(practicaRepository, "exists").mockResolvedValue(false);
      jest.spyOn(practicaRepository, "create").mockResolvedValue({
        _id: "456",
        nombre: "Biopsia de piel actualizada",
      });
      jest.spyOn(practicaRepository, "delete").mockResolvedValue(true);
      jest.spyOn(medicoRepository, "find").mockResolvedValue([]);
      jest.spyOn(turnoRepository, "exists").mockResolvedValue(false);

      const result = await practicaService.actualizar("123", {
        nombre: "Biopsia de piel actualizada",
      });

      expect(practicaRepository.create).toHaveBeenCalledWith({
        nombre: "Biopsia de piel actualizada",
      });
      expect(result.practica.nombre).toBe("Biopsia de piel actualizada");
    });

    test("debería lanzar NotFoundError si no existe", async () => {
      jest.spyOn(practicaRepository, "findById").mockResolvedValue(null);

      await expect(practicaService.actualizar("inexistente", {})).rejects.toThrow(NotFoundError);
    });
  });

  describe("eliminar", () => {
    test("debería eliminar la práctica si existe", async () => {
      jest.spyOn(practicaRepository, "findById").mockResolvedValue({ _id: "123" });
      jest.spyOn(practicaRepository, "delete").mockResolvedValue(true);
      jest.spyOn(medicoRepository, "find").mockResolvedValue([]);
      jest.spyOn(turnoRepository, "exists").mockResolvedValue(false);

      await practicaService.eliminar("123");

      expect(practicaRepository.delete).toHaveBeenCalledWith("123");
    });

    test("debería lanzar NotFoundError si no existe", async () => {
      jest.spyOn(practicaRepository, "findById").mockResolvedValue(null);

      await expect(practicaService.eliminar("inexistente")).rejects.toThrow(NotFoundError);
    });
  });
});
