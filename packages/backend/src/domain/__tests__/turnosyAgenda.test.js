import { jest } from "@jest/globals";
import { Turno } from "../turnosyAgenda/Turno.js";
import { CambioEstadoTurno } from "../turnosyAgenda/CambioEstadoTurno.js";
import { EstadoTurno } from "../enums/EstadoTurno.js";
import { FactoryNotificacion } from "../notificaciones/FactoryNotificacion.js";

describe("CambioEstadoTurno", () => {
  test("debería crear un cambio de estado con sus propiedades y fecha automática", () => {
    const cambio = new CambioEstadoTurno(
      EstadoTurno.RESERVADO,
      {},
      "paciente1",
      "Reserva",
    );
    expect(cambio.estado).toBe(EstadoTurno.RESERVADO);
    expect(cambio.usuario).toBe("paciente1");
    expect(cambio.motivo).toBe("Reserva");
    expect(cambio.fechaHoraIngreso).toBeInstanceOf(Date);
  });
});

describe("Turno", () => {
  beforeEach(() => {
    jest
      .spyOn(FactoryNotificacion, "crearSegunEstadoTurno")
      .mockReturnValue(null);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("debería crear un turno en estado DISPONIBLE", () => {
    const turno = new Turno("medico1", new Date(), "sede1", "practica1");
    expect(turno.estado).toBe(EstadoTurno.DISPONIBLE);
    expect(turno.paciente).toBeUndefined();
    expect(turno.historialEstados).toEqual([]);
  });

  test("actualizarEstado debería cambiar el estado del turno", () => {
    const turno = new Turno("medico1", new Date(), "sede1", "practica1");
    turno.actualizarEstado(
      EstadoTurno.RESERVADO,
      "paciente1",
      "Reserva online",
    );
    expect(turno.estado).toBe(EstadoTurno.RESERVADO);
  });

  test("actualizarEstado debería agregar el cambio al historial de estados", () => {
    const turno = new Turno("medico1", new Date(), "sede1", "practica1");
    turno.actualizarEstado(
      EstadoTurno.RESERVADO,
      "paciente1",
      "Reserva online",
    );
    expect(turno.historialEstados).toHaveLength(1);
    expect(turno.historialEstados[0].estado).toBe(EstadoTurno.RESERVADO);
  });

  test("actualizarEstado debería acumular múltiples cambios en el historial", () => {
    const turno = new Turno("medico1", new Date(), "sede1", "practica1");
    turno.actualizarEstado(EstadoTurno.RESERVADO, "paciente1", "Reserva");
    turno.actualizarEstado(EstadoTurno.CANCELADO, "paciente1", "Cancelación");
    expect(turno.historialEstados).toHaveLength(2);
    expect(turno.estado).toBe(EstadoTurno.CANCELADO);
  });
});
