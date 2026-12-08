import mongoose from "mongoose";
import { DiaSemana } from "../domain/enums/DiaSemana.js";
import { Medico } from "../domain/actoresySede/Medico.js";

const disponibilidadSchema = new mongoose.Schema({
  diaSemana: { type: String, enum: Object.values(DiaSemana) },
  horaDesde: { type: String },
  horaHasta: { type: String },
  sede: { type: mongoose.Schema.Types.ObjectId, ref: "Sede" },
});

const schema = new mongoose.Schema(
  {
    usuario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Usuario",
      required: true,
    },
    matricula: { type: String, required: true, unique: true },
    nombre: { type: String, required: true },
    especialidades: [{ type: mongoose.Schema.Types.ObjectId, ref: "Especialidad" }],
    practicas: [{ type: mongoose.Schema.Types.ObjectId, ref: "Practica" }],
    disponibilidades: [disponibilidadSchema],
  },
  { timestamps: true },
);

schema.loadClass(Medico);
export const MedicoModel = mongoose.model("Medico", schema);
