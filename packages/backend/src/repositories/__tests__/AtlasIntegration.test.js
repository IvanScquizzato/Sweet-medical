import { jest } from "@jest/globals";
import crypto from "crypto";
if (!global.crypto) {
  global.crypto = crypto;
}
import "dotenv/config";
import mongoose from "mongoose";
import { connectDB, closeDB } from "../../config/db.js";
import { BaseRepository } from "../BaseRepository.js";

const TestIntegracionSchema = new mongoose.Schema({
  msg: String,
  fecha: Date
});
// Creamos un modelo separado para no afectar otros
const TestIntegracionModel = mongoose.model("TestIntegracion", TestIntegracionSchema);

/**
 * Este test prueba la conexión real con MongoDB Atlas usando Mongoose.
 * Se recomienda correrlo solo cuando sea necesario para verificar conectividad.
 */
describe("Prueba de Integración con MongoDB Atlas (Mongoose)", () => {
  let repository;

  beforeAll(async () => {
    try {
      await connectDB();
      // Usamos una base de datos específica para pruebas cambiando el context de la conexion (opcional)
      repository = new BaseRepository(TestIntegracionModel);
    } catch (error) {
      console.error("No se pudo conectar a Atlas:", error.message);
      throw error;
    }
  });

  afterAll(async () => {
    // Limpiamos la colección de prueba antes de cerrar
    try {
      await TestIntegracionModel.deleteMany({});
      await closeDB();
    } catch (e) {
      // Ignorar errores en limpieza
    }
  });

  test("debería conectar y crear un documento en Atlas", async () => {
    const data = { 
      msg: "Prueba de integración", 
      fecha: new Date()
    };
    
    const result = await repository.create(data);
    
    expect(result._id).toBeDefined();
    expect(result.msg).toBe("Prueba de integración");
    
    // Verificar que realmente se guardó
    const stored = await repository.findById(result._id);
    expect(stored).toBeDefined();
    expect(stored.msg).toBe(data.msg);
  });

  test("debería listar documentos desde Atlas", async () => {
    const results = await repository.find({ msg: "Prueba de integración" });
    expect(Array.isArray(results)).toBe(true);
    expect(results.length).toBeGreaterThan(0);
  });
});
