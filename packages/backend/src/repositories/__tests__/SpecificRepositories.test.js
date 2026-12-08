import { jest } from "@jest/globals";
import crypto from "crypto";
if (!global.crypto) {
  global.crypto = crypto;
}
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";

// Mock del módulo de base de datos
jest.unstable_mockModule("../../config/db.js", () => ({
  getDB: jest.fn(),
  connectDB: jest.fn(),
}));

const { pacienteRepository } = await import("../PacienteRepository.js");
const { turnoRepository } = await import("../TurnoRepository.js");
const { UsuarioModel } = await import("../../models/UsuarioModel.js");
const { SedeModel } = await import("../../models/SedeModel.js");
const { MedicoModel } = await import("../../models/MedicoModel.js");

describe("Repositorios Específicos con Mongoose", () => {
  let mongoServer;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
  }, 60000);

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  describe("PacienteRepository", () => {
    beforeEach(async () => {
      await pacienteRepository.model.deleteMany({});
      await UsuarioModel.deleteMany({});
    });

    test("debería encontrar por DNI", async () => {
      const usuario = await UsuarioModel.create({ nombreUsuario: "user", password: "pwd" });
      await pacienteRepository.create({ usuario: usuario._id, nombre: "Juan", dni: "12345" });
      
      const found = await pacienteRepository.findByDni("12345");
      expect(found).toBeDefined();
      expect(found.nombre).toBe("Juan");
    });
  });

  describe("TurnoRepository", () => {
    let medicoId;
    let sedeId;

    beforeEach(async () => {
      await turnoRepository.model.deleteMany({});
      await MedicoModel.deleteMany({});
      await SedeModel.deleteMany({});
      await UsuarioModel.deleteMany({});

      const usuario = await UsuarioModel.create({ nombreUsuario: "medico1", password: "pwd" });
      const sede = await SedeModel.create({ nombre: "Sede 1", direccion: "Dir 1" });
      const medico = await MedicoModel.create({ usuario: usuario._id, matricula: "M123", nombre: "Dr. Test" });
      
      medicoId = medico._id;
      sedeId = sede._id;
    });

    test("debería encontrar turnos pendientes de un médico", async () => {
      await turnoRepository.model.insertMany([
        { medico: medicoId, sede: sedeId, estado: "PENDIENTE", fechaHora: new Date("2024-05-01T10:00:00Z") },
        { medico: medicoId, sede: sedeId, estado: "CONFIRMADO", fechaHora: new Date("2024-05-02T10:00:00Z") },
        { medico: new mongoose.Types.ObjectId(), sede: sedeId, estado: "PENDIENTE", fechaHora: new Date("2024-05-03T10:00:00Z") },
      ]);

      const pendientes = await turnoRepository.findPendientesByMedico(medicoId);
      expect(pendientes).toHaveLength(1);
      expect(pendientes[0].estado).toBe("PENDIENTE");
    });

    test("debería soportar paginación en métodos específicos", async () => {
      const turnos = Array.from({ length: 15 }, (_, i) => ({
        medico: medicoId,
        sede: sedeId,
        fechaHora: new Date(`2024-05-${String(i + 1).padStart(2, '0')}T10:00:00Z`),
        estado: "PENDIENTE"
      }));
      await turnoRepository.model.insertMany(turnos);

      const result = await turnoRepository.findByMedico(medicoId, { page: 1, pageSize: 5 });
      expect(result.items).toHaveLength(5);
      expect(result.pagination.totalItems).toBe(15);
    });
    test("debería no encontrar ningún turno ya que ninguno está disponible", async ()=>{
      expect((await turnoRepository.findByFiltros({}, undefined)).items).toHaveLength(0)
    })
    
  });
});
