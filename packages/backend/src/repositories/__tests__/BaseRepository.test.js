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

const { BaseRepository } = await import("../BaseRepository.js");

// Un modelo Mongoose de prueba
const TestSchema = new mongoose.Schema({
  nombre: String,
  valor: Number,
  activo: Boolean
});
const TestModel = mongoose.model("TestCollection", TestSchema);

class TestRepository extends BaseRepository {
  constructor() {
    super(TestModel);
  }
}

describe("BaseRepository con Mongoose", () => {
  let repository;
  let mongoServer;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
    repository = new TestRepository();
  }, 60000);

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    await TestModel.deleteMany({});
  });

  test("debería crear un documento", async () => {
    const data = { nombre: "Test", valor: 123 };
    const result = await repository.create(data);

    expect(result._id).toBeDefined();
    expect(result.nombre).toBe("Test");
    
    const stored = await TestModel.findById(result._id);
    expect(stored).toBeDefined();
    expect(stored.nombre).toBe("Test");
  });

  test("debería encontrar documentos (sin paginación)", async () => {
    await TestModel.insertMany([
      { nombre: "A", activo: true },
      { nombre: "B", activo: true },
      { nombre: "C", activo: false },
    ]);

    const results = await repository.find({ activo: true });
    expect(results).toHaveLength(2);
    expect(results[0].nombre).toBe("A");
  });

  test("debería encontrar documentos con paginación", async () => {
    await TestModel.insertMany([
      { valor: 1 }, { valor: 2 }, { valor: 3 }, { valor: 4 }, { valor: 5 }
    ]);

    const result = await repository.find({}, { page: 1, pageSize: 2 });
    
    expect(result.items).toHaveLength(2);
    expect(result.pagination.totalItems).toBe(5);
    expect(result.pagination.totalPages).toBe(3);
    expect(result.pagination.currentPage).toBe(1);
  });

  test("debería encontrar un documento por ID", async () => {
    const doc = await TestModel.create({ nombre: "ID Test" });

    const found = await repository.findById(doc._id);
    expect(found).toBeDefined();
    expect(found.nombre).toBe("ID Test");
  });

  test("debería actualizar un documento", async () => {
    const doc = await TestModel.create({ nombre: "Original" });

    const updated = await repository.update(doc._id, { nombre: "Modificado" });
    expect(updated.nombre).toBe("Modificado");

    const stored = await TestModel.findById(doc._id);
    expect(stored.nombre).toBe("Modificado");
  });

  test("debería eliminar un documento", async () => {
    const doc = await TestModel.create({ nombre: "A borrar" });

    const deleted = await repository.delete(doc._id);
    expect(deleted).toBe(true);

    const stored = await TestModel.findById(doc._id);
    expect(stored).toBeNull();
  });

  test("debería verificar si existe un documento", async () => {
    await TestModel.create({ nombre: "secreta" });
    
    const exists = await repository.exists({ nombre: "secreta" });
    expect(exists).toBe(true);

    const notExists = await repository.exists({ nombre: "inexistente" });
    expect(notExists).toBe(false);
  });
});
