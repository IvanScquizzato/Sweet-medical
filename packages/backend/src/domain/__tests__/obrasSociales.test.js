import { ObraSocial } from "../obrasSociales/ObraSocial.js";
import { Plan } from "../obrasSociales/Plan.js";
import { CoberturaEspecialidad } from "../obrasSociales/CoberturaEspecialidad.js";
import { CoberturaPractica } from "../obrasSociales/CoberturaPractica.js";
import { NivelCobertura } from "../enums/NivelCobertura.js";

describe("CoberturaEspecialidad", () => {
  test("debería crear una cobertura de especialidad con sus propiedades", () => {
    const cobertura = new CoberturaEspecialidad(
      "esp-1",
      NivelCobertura.TOTAL,
      0.5,
    );
    expect(cobertura.especialidad).toBe("esp-1");
    expect(cobertura.nivel).toBe(NivelCobertura.TOTAL);
    expect(cobertura.porcentaje).toBe(0.5);
  });
});

describe("CoberturaPractica", () => {
  test("debería crear una cobertura de práctica con sus propiedades", () => {
    const cobertura = new CoberturaPractica(
      "prac-1",
      NivelCobertura.PARCIAL,
      0.3,
    );
    expect(cobertura.practica).toBe("prac-1");
    expect(cobertura.nivel).toBe(NivelCobertura.PARCIAL);
    expect(cobertura.porcentaje).toBe(0.3);
  });
});

describe("ObraSocial", () => {
  test("debería crear una obra social con sus propiedades", () => {
    const obraSocial = new ObraSocial("1", "OSDE", []);
    expect(obraSocial.id).toBe("1");
    expect(obraSocial.nombre).toBe("OSDE");
    expect(obraSocial.planes).toEqual([]);
  });

  test("agregarPlan debería agregar un plan al array", () => {
    const obraSocial = new ObraSocial("1", "OSDE", []);
    const plan = { id: "plan-1", nombre: "Plan 210" };
    obraSocial.agregarPlan(plan);
    expect(obraSocial.planes).toHaveLength(1);
    expect(obraSocial.planes[0]).toBe(plan);
  });

  test("obtenerPlan debería retornar el plan si existe", () => {
    const plan = { id: "plan-1" };
    const obraSocial = new ObraSocial("1", "OSDE", [plan]);
    expect(obraSocial.obtenerPlan(plan)).toBe(plan);
  });

  test("obtenerPlan debería retornar undefined si no existe", () => {
    const obraSocial = new ObraSocial("1", "OSDE", []);
    expect(obraSocial.obtenerPlan({ id: "inexistente" })).toBeUndefined();
  });
});

describe("Plan", () => {
  const espId = "esp-123";
  const pracId = "prac-123";

  const especialidad = { _id: { toString: () => espId } };
  const practica = { _id: { toString: () => pracId } };

  const coberturaEsp = {
    especialidad: { toString: () => espId },
    nivel: NivelCobertura.TOTAL,
    porcentaje: 0.5,
  };

  const coberturaPrac = {
    practica: { toString: () => pracId },
    nivel: NivelCobertura.PARCIAL,
    porcentaje: 0.3,
  };

  test("debería retornar la cobertura de especialidad si existe", () => {
    const plan = new Plan("1", "Plan A", [coberturaEsp], []);
    const resultado = plan.obtenerCoberturaEspecialidad(especialidad);
    expect(resultado).toBe(coberturaEsp);
  });

  test("debería retornar cobertura SIN_COBERTURA si la especialidad no está en el plan", () => {
    const plan = new Plan("1", "Plan A", [], []);
    const resultado = plan.obtenerCoberturaEspecialidad(especialidad);
    expect(resultado.nivel).toBe(NivelCobertura.SIN_COBERTURA);
    expect(resultado.porcentaje).toBe(1);
  });

  test("debería retornar la cobertura de práctica si existe", () => {
    const plan = new Plan("1", "Plan A", [], [coberturaPrac]);
    const resultado = plan.obtenerCoberturaPractica(practica);
    expect(resultado).toBe(coberturaPrac);
  });

  test("debería retornar cobertura SIN_COBERTURA si la práctica no está en el plan", () => {
    const plan = new Plan("1", "Plan A", [], []);
    const resultado = plan.obtenerCoberturaPractica(practica);
    expect(resultado.nivel).toBe(NivelCobertura.SIN_COBERTURA);
    expect(resultado.porcentaje).toBe(1.0);
  });
});
