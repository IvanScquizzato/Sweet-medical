import { Especialidad } from "../serviciosyCatalogo/Especialidad.js";
import { Practica } from "../serviciosyCatalogo/Practica.js";
import { DisponibilidadHoraria } from "../serviciosyCatalogo/DisponibilidadHoraria.js";

describe("Especialidad", () => {
  test("debería crear una especialidad con sus propiedades", () => {
    const especialidad = new Especialidad("1", "Cardiología", 30, 5000);
    expect(especialidad.id).toBe("1");
    expect(especialidad.nombre).toBe("Cardiología");
    expect(especialidad.duracionTurnoEnMins).toBe(30);
    expect(especialidad.costoConsulta).toBe(5000);
  });
});

describe("Practica", () => {
  test("debería crear una práctica con sus propiedades", () => {
    const practica = new Practica("1", "DERM-01", "Biopsia de piel", 45, 5000);
    expect(practica.id).toBe("1");
    expect(practica.codigo).toBe("DERM-01");
    expect(practica.nombre).toBe("Biopsia de piel");
    expect(practica.duracionTurnoEnMins).toBe(45);
    expect(practica.costo).toBe(5000);
  });
});

describe("DisponibilidadHoraria", () => {
  test("debería crear una disponibilidad con sus propiedades", () => {
    const disponibilidad = new DisponibilidadHoraria("LUNES", "09:00", "17:00");
    expect(disponibilidad.diaSemana).toBe("LUNES");
    expect(disponibilidad.horaDesde).toBe("09:00");
    expect(disponibilidad.horaHasta).toBe("17:00");
  });
});
