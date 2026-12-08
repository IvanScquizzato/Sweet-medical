import { Medico } from "../actoresySede/Medico.js";
import { Paciente } from "../actoresySede/Paciente.js";

describe("Medico", () => {
  test("debería crear un médico con sus propiedades", () => {
    const medico = new Medico(
      "usuario1",
      "MAT-001",
      "Dr. House",
      [],
      [],
      [],
    );
    expect(medico.usuario).toBe("usuario1");
    expect(medico.matricula).toBe("MAT-001");
    expect(medico.nombre).toBe("Dr. House");
    expect(medico.especialidades).toEqual([]);
    expect(medico.practicas).toEqual([]);
    expect(medico.disponibilidades).toEqual([]);
  });

  test("debería inicializar arrays vacíos cuando se pasan null", () => {
    const medico = new Medico(
      "usuario1",
      "MAT-001",
      "Dr. House",
      null,
      null,
      null,
    );
    expect(medico.especialidades).toEqual([]);
    expect(medico.practicas).toEqual([]);
    expect(medico.disponibilidades).toEqual([]);
  });

  test("definirDisponibilidad debería agregar la disponibilidad al array", () => {
    const medico = new Medico(
      "usuario1",
      "MAT-001",
      "Dr. House",
      [],
      [],
      [],
    );
    const disponibilidad = {
      diaSemana: "LUNES",
      horaDesde: "09:00",
      horaHasta: "17:00",
    };
    medico.definirDisponibilidad(disponibilidad);

    expect(medico.disponibilidades[0]).toBe(disponibilidad);
  });

  test("definirDisponibilidad debería permitir agregar múltiples disponibilidades", () => {
    const medico = new Medico(
      "usuario1",
      "MAT-001",
      "Dr. House",
      [],
      [],
      [],
    );
    medico.definirDisponibilidad({ diaSemana: "LUNES" });
    medico.definirDisponibilidad({ diaSemana: "MARTES" });
    expect(medico.disponibilidades).toHaveLength(2);
  });
});

describe("Paciente", () => {
  test("debería crear un paciente con sus propiedades", () => {
    const paciente = new Paciente(
      "usuario1",
      "12345678",
      "Juan Pérez",
      "OSDE",
      "Plan 210",
    );
    expect(paciente.usuario).toBe("usuario1");
    expect(paciente.dni).toBe("12345678");
    expect(paciente.nombre).toBe("Juan Pérez");
    expect(paciente.obraSocial).toBe("OSDE");
    expect(paciente.plan).toBe("Plan 210");
  });
});
