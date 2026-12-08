import { Notificacion } from "../notificaciones/Notificacion.js";
import { FactoryNotificacion } from "../notificaciones/FactoryNotificacion.js";
import { EstadoTurno } from "../enums/EstadoTurno.js";

describe("Notificacion", () => {
  test("debería crear una notificación con sus propiedades", () => {
    const notif = new Notificacion(
      "id-1",
      "destinatario1",
      "remitente1",
      "Mensaje de prueba",
    );
    expect(notif.id).toBe("id-1");
    expect(notif.destinatario).toBe("destinatario1");
    expect(notif.remitente).toBe("remitente1");
    expect(notif.mensaje).toBe("Mensaje de prueba");
    expect(notif.leida).toBe(false);
  });

  test("debería generar un id automático si no se provee", () => {
    const notif = new Notificacion(null, "dest", "rem", "msg");
    expect(notif.id).toBeDefined();
    expect(typeof notif.id).toBe("string");
  });

  test("marcarComoLeida debería marcar la notificación como leída", () => {
    const notif = new Notificacion(null, "dest", "rem", "msg");
    notif.marcarComoLeida();
    expect(notif.leida).toBe(true);
    expect(notif.fechaHoraLeida).not.toBeNull();
  });

  test("marcarComoNoLeida debería marcar la notificación como no leída", () => {
    const notif = new Notificacion(null, "dest", "rem", "msg");
    notif.marcarComoLeida();
    notif.marcarComoNoLeida();
    expect(notif.leida).toBe(false);
    expect(notif.fechaHoraLeida).toBeNull();
  });
});

describe("FactoryNotificacion - HandlerTraductorMensaje", () => {
  test("debería traducir un mensaje con variables en español", () => {
    const resultado = FactoryNotificacion.HandlerTraductorMensaje(
      "turno.reservado",
      { paciente: "Juan Pérez", detalle: "Cardiología", fecha: "Jueves 09 de julio de 2026 a las 18hs" },
    );
    expect(resultado).toBe("El paciente Juan Pérez ha reservado un turno de Cardiología para el Jueves 09 de julio de 2026 a las 18hs.");
  });

  test("debería dejar la variable sin reemplazar si no se provee", () => {
    const resultado = FactoryNotificacion.HandlerTraductorMensaje(
      "turno.reservado",
      {},
    );
    expect(resultado).toBe("El paciente {paciente} ha reservado un turno de {detalle} para el {fecha}.");
  });

  test("debería retornar string vacío si la key no existe", () => {
    const resultado = FactoryNotificacion.HandlerTraductorMensaje(
      "turno.inexistente",
      {},
    );
    expect(resultado).toBe("");
  });

  test("debería traducir en inglés si se especifica el idioma", () => {
    const resultado = FactoryNotificacion.HandlerTraductorMensaje(
      "turno.reservado",
      { paciente: "Juan Pérez", detalle: "Cardiología", fecha: "Thursday July 9th 2026 at 6pm" },
      "en",
    );
    expect(resultado).toBe("Patient Juan Pérez booked an appointment for Cardiología on Thursday July 9th 2026 at 6pm.");
  });
});

describe("FactoryNotificacion - crearSegunEstadoTurno", () => {
  test("debería crear una notificación para estado RESERVADO", () => {
    const factory = new FactoryNotificacion();
    const turno = {
      estado: EstadoTurno.RESERVADO,
      medico: { nombre: "Dr. House", usuario: "drhouse" },
      paciente: { nombre: "Juan", usuario: "juan" },
      fechaHora: new Date('2026-07-09T18:00:00.000Z'),
    };
    const notif = factory.crearSegunEstadoTurno(turno);
    expect(notif).toBeDefined();
    expect(factory.notificaciones).toHaveLength(1);
  });

  test("debería crear una notificación para estado CANCELADO", () => {
    const factory = new FactoryNotificacion();
    const turno = {
      estado: EstadoTurno.CANCELADO,
      medico: { nombre: "Dr. House", usuario: "drhouse" },
      paciente: { nombre: "Juan", usuario: "juan" },
      historialEstados: [{ estado: EstadoTurno.CANCELADO, usuario: "juan" }],
    };
    const notif = factory.crearSegunEstadoTurno(turno);
    expect(notif).toBeDefined();
    expect(factory.notificaciones).toHaveLength(1);
  });

  test("no debería crear notificación si el estado es desconocido", () => {
    const factory = new FactoryNotificacion();
    const notif = factory.crearSegunEstadoTurno({
      estado: "ESTADO_INEXISTENTE",
    });
    expect(notif).toBeUndefined();
    expect(factory.notificaciones).toHaveLength(0);
  });

  test("no debería crear notificación si no hay estado", () => {
    const factory = new FactoryNotificacion();
    const notif = factory.crearSegunEstadoTurno({});
    expect(notif).toBeUndefined();
  });
});
