import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import {
  EspecialidadModel,
  MedicoModel,
  ObraSocialModel,
  PacienteModel,
  PlanModel,
  PracticaModel,
  SedeModel,
  TurnoModel,
  UsuarioModel,
  RefreshTokenModel,
  NotificacionModel,
} from "./src/models/index.js";
import { PropuestaModel } from "./src/models/PropuestaModel.js";
import { DiaSemana } from "./src/domain/enums/DiaSemana.js";

const MONGO_URI = process.env.MONGODB_URI;

// Helper to get dates relative to today
const getNextMonday = (hour = 10, minutes = 0) => {
  const date = new Date();
  const day = date.getDay();
  const daysUntilNextMonday = (1 - day + 7) % 7 || 7;
  date.setDate(date.getDate() + daysUntilNextMonday);
  date.setHours(hour, minutes, 0, 0);
  return date;
};

const getMondayAfterNext = (hour = 10, minutes = 0) => {
  const date = getNextMonday(hour, minutes);
  date.setDate(date.getDate() + 7);
  return date;
};

const getNextTuesday = (hour = 9, minutes = 30) => {
  const date = new Date();
  const day = date.getDay();
  const daysUntilNextTuesday = (2 - day + 7) % 7 || 7;
  date.setDate(date.getDate() + daysUntilNextTuesday);
  date.setHours(hour, minutes, 0, 0);
  return date;
};

const getNextWednesday = (hour = 16, minutes = 0) => {
  const date = new Date();
  const day = date.getDay();
  const daysUntilNextWednesday = (3 - day + 7) % 7 || 7;
  date.setDate(date.getDate() + daysUntilNextWednesday);
  date.setHours(hour, minutes, 0, 0);
  return date;
};

const getNextThursday = (hour = 10, minutes = 0) => {
  const date = new Date();
  const day = date.getDay();
  const daysUntilNextThursday = (4 - day + 7) % 7 || 7;
  date.setDate(date.getDate() + daysUntilNextThursday);
  date.setHours(hour, minutes, 0, 0);
  return date;
};

const getNextFriday = (hour = 10, minutes = 0) => {
  const date = new Date();
  const day = date.getDay();
  const daysUntilNextFriday = (5 - day + 7) % 7 || 7;
  date.setDate(date.getDate() + daysUntilNextFriday);
  date.setHours(hour, minutes, 0, 0);
  return date;
};

const seedDB = async () => {
  try {
    console.log("Conectando a la base de datos...");
    await mongoose.connect(MONGO_URI);
    console.log("¡Conectado exitosamente!");

    console.log("Limpiando colecciones existentes...");
    await Promise.all([
      EspecialidadModel.deleteMany({}),
      MedicoModel.deleteMany({}),
      ObraSocialModel.deleteMany({}),
      PacienteModel.deleteMany({}),
      PlanModel.deleteMany({}),
      PracticaModel.deleteMany({}),
      SedeModel.deleteMany({}),
      TurnoModel.deleteMany({}),
      UsuarioModel.deleteMany({}),
      RefreshTokenModel.deleteMany({}),
      NotificacionModel.deleteMany({}),
      PropuestaModel.deleteMany({}),
    ]);

    console.log("Creando Usuarios...");
    const hashedPassPaciente = await bcrypt.hash("paciente123", 10);
    const hashedPassMedico = await bcrypt.hash("medico123", 10);

    const userJuan = await UsuarioModel.create({ nombreUsuario: "juan_perez", password: hashedPassPaciente });
    const userMaria = await UsuarioModel.create({ nombreUsuario: "maria_gomez", password: hashedPassPaciente });
    const userCarlos = await UsuarioModel.create({ nombreUsuario: "carlos_particular", password: hashedPassPaciente });

    const userRoberto = await UsuarioModel.create({ nombreUsuario: "dr_gomez", password: hashedPassMedico });
    const userMartinez = await UsuarioModel.create({ nombreUsuario: "dr_martinez", password: hashedPassMedico });
    const userLopez = await UsuarioModel.create({ nombreUsuario: "dra_lopez", password: hashedPassMedico });
    const userGarcia = await UsuarioModel.create({ nombreUsuario: "dr_garcia", password: hashedPassMedico });

    console.log("Creando Sedes...");
    const sedeCentro = await SedeModel.create({ nombre: "Sede Centro", direccion: "Av. Corrientes 1234, CABA" });
    const sedeNorte = await SedeModel.create({ nombre: "Sede Norte", direccion: "Av. Cabildo 4567, CABA" });

    console.log("Creando Especialidades...");
    const cardiologia = await EspecialidadModel.create({
      nombre: "Cardiología",
      duracionTurnoEnMins: 30,
      costoConsulta: 5000,
    });
    const pediatria = await EspecialidadModel.create({
      nombre: "Pediatría",
      duracionTurnoEnMins: 20,
      costoConsulta: 3500,
    });

    console.log("Creando Prácticas...");
    const ecg = await PracticaModel.create({
      codigo: "PR-ECG-01",
      nombre: "Electrocardiograma",
      duracionTurnoEnMins: 15,
      costo: 5000,
    });
    const eco = await PracticaModel.create({
      codigo: "PR-ECO-02",
      nombre: "Ecocardiograma",
      duracionTurnoEnMins: 45,
      costo: 12000,
    });
    const rx = await PracticaModel.create({
      codigo: "PR-RX-03",
      nombre: "Radiografía de Tórax",
      duracionTurnoEnMins: 10,
      costo: 6000,
    });

    console.log("Creando Planes y Coberturas...");
    // Plan Oro Plus (Juan Perez and Maria Gomez)
    const planOro = await PlanModel.create({
      nombre: "Plan Oro Plus",
      coberturasEspecialidad: [
        { especialidad: cardiologia._id, nivel: "TOTAL", porcentaje: 0 }, // Cobertura TOTAL: paga $0
      ],
      coberturasPractica: [
        { practica: ecg._id, nivel: "PARCIAL", porcentaje: 0.7 }, // Cobertura PARCIAL: paga el 70% de 5000 = $3500
        { practica: rx._id, nivel: "TOTAL", porcentaje: 0 },
        // eco (Ecocardiograma) is NOT in planOro, so it defaults to SIN_COBERTURA, paying 100% = $12000
      ],
    });

    // Plan Particular (Carlos Particular) has empty coverages, paying 100% of everything
    const planParticular = await PlanModel.create({
      nombre: "Plan Particular",
      coberturasEspecialidad: [],
      coberturasPractica: [],
    });

    console.log("Creando Obras Sociales...");
    const osde = await ObraSocialModel.create({ nombre: "OSDE", planes: [planOro._id] });
    const particularOS = await ObraSocialModel.create({ nombre: "Particular", planes: [planParticular._id] });

    console.log("Creando Pacientes...");
    const pacienteJuan = await PacienteModel.create({
      usuario: userJuan._id,
      dni: "30123456",
      nombre: "Juan Pérez",
      obraSocial: osde._id,
      plan: planOro._id,
    });

    const pacienteMaria = await PacienteModel.create({
      usuario: userMaria._id,
      dni: "31123456",
      nombre: "María Gómez",
      obraSocial: osde._id,
      plan: planOro._id,
    });

    const pacienteCarlos = await PacienteModel.create({
      usuario: userCarlos._id,
      dni: "32123456",
      nombre: "Carlos Particular",
      obraSocial: particularOS._id,
      plan: planParticular._id,
    });

    console.log("Creando Médicos...");
    const drGomez = await MedicoModel.create({
      usuario: userRoberto._id,
      matricula: "MN-111111",
      nombre: "Dr. Roberto Gómez",
      especialidades: [cardiologia._id, pediatria._id],
      practicas: [ecg._id, eco._id, rx._id],
      disponibilidades: [
        { diaSemana: DiaSemana.LUNES, horaDesde: "08:00", horaHasta: "14:00", sede: sedeCentro._id },
        { diaSemana: DiaSemana.LUNES, horaDesde: "16:00", horaHasta: "21:00", sede: sedeCentro._id },
        { diaSemana: DiaSemana.MARTES, horaDesde: "08:00", horaHasta: "12:00", sede: sedeCentro._id },
        { diaSemana: DiaSemana.MIERCOLES, horaDesde: "14:00", horaHasta: "20:00", sede: sedeCentro._id },
      ],
    });

    const drMartinez = await MedicoModel.create({
      usuario: userMartinez._id,
      matricula: "MN-222222",
      nombre: "Dr. Martínez",
      especialidades: [cardiologia._id],
      practicas: [],
      disponibilidades: [
        { diaSemana: DiaSemana.LUNES, horaDesde: "08:00", horaHasta: "14:00", sede: sedeCentro._id },
        { diaSemana: DiaSemana.MARTES, horaDesde: "08:00", horaHasta: "12:00", sede: sedeCentro._id },
        { diaSemana: DiaSemana.MIERCOLES, horaDesde: "14:00", horaHasta: "20:00", sede: sedeCentro._id },
        { diaSemana: DiaSemana.JUEVES, horaDesde: "08:00", horaHasta: "12:00", sede: sedeCentro._id },
        { diaSemana: DiaSemana.VIERNES, horaDesde: "09:00", horaHasta: "13:00", sede: sedeCentro._id },
      ],
    });

    const draLopez = await MedicoModel.create({
      usuario: userLopez._id,
      matricula: "MN-333333",
      nombre: "Dra. López",
      especialidades: [cardiologia._id],
      practicas: [ecg._id],
      disponibilidades: [
        { diaSemana: DiaSemana.LUNES, horaDesde: "08:00", horaHasta: "14:00", sede: sedeCentro._id },
        { diaSemana: DiaSemana.MARTES, horaDesde: "08:00", horaHasta: "12:00", sede: sedeCentro._id },
      ],
    });

    const drGarcia = await MedicoModel.create({
      usuario: userGarcia._id,
      matricula: "MN-444444",
      nombre: "Dr. García",
      especialidades: [cardiologia._id],
      practicas: [eco._id],
      disponibilidades: [
        { diaSemana: DiaSemana.MIERCOLES, horaDesde: "14:00", horaHasta: "20:00", sede: sedeCentro._id },
        { diaSemana: DiaSemana.JUEVES, horaDesde: "08:00", horaHasta: "12:00", sede: sedeCentro._id },
      ],
    });

    console.log("Creando Turnos...");

    // --- FLUJO 1 & FLUJO 2 ---
    // Helper para fechas fijas de julio (año actual)
    const fechaFija = (dia, hour, minutes = 0) => {
      const date = new Date();
      date.setMonth(6, dia); // mes 6 = Julio (0-indexado)
      date.setHours(hour, minutes, 0, 0);
      return date;
    };

    const crearTurnoDisponible = async ({ medico, fecha, practica = null, duracionMins = 30, costo = 5000 }) =>
      TurnoModel.create({
        medico: medico._id,
        fechaHora: fecha,
        fechaHoraFin: new Date(fecha.getTime() + duracionMins * 60000),
        sede: sedeCentro._id,
        especialidad: cardiologia._id,
        ...(practica ? { practica: practica._id } : {}),
        estado: "DISPONIBLE",
        costo,
        historialEstados: [{ estado: "DISPONIBLE", quien: "SISTEMA", motivo: "Generación por disponibilidad" }],
      });

    // 1. Dr. Gómez: Lunes 6/07 10:00 hs - Cobertura TOTAL ($0)
    const fechaMartinezDisp = fechaFija(6, 10, 0);
    const turnoMartinezDisp = await TurnoModel.create({
      medico: drGomez._id,
      fechaHora: fechaMartinezDisp,
      fechaHoraFin: new Date(fechaMartinezDisp.getTime() + 30 * 60000),
      sede: sedeCentro._id,
      especialidad: cardiologia._id,
      estado: "DISPONIBLE",
      costo: 5000,
      historialEstados: [{ estado: "DISPONIBLE", quien: "SISTEMA", motivo: "Generación por disponibilidad" }],
    });

    // 2. Dr. Gómez: Martes 7/07 09:30 hs - Cobertura PARCIAL ($3500)
    const fechaLopezDisp = fechaFija(7, 9, 30);
    const turnoLopezDisp = await TurnoModel.create({
      medico: drGomez._id,
      fechaHora: fechaLopezDisp,
      fechaHoraFin: new Date(fechaLopezDisp.getTime() + 30 * 60000),
      sede: sedeCentro._id,
      especialidad: cardiologia._id,
      practica: ecg._id,
      estado: "DISPONIBLE",
      costo: 5000,
      historialEstados: [{ estado: "DISPONIBLE", quien: "SISTEMA", motivo: "Generación por disponibilidad" }],
    });

    // 3. Dr. Gómez: Miércoles 8/07 16:00 hs - NO CUBIERTA ($12000)
    const fechaGarciaDisp = fechaFija(8, 16, 0);
    const turnoGarciaDisp = await TurnoModel.create({
      medico: drGomez._id,
      fechaHora: fechaGarciaDisp,
      fechaHoraFin: new Date(fechaGarciaDisp.getTime() + 45 * 60000),
      sede: sedeCentro._id,
      especialidad: cardiologia._id,
      practica: eco._id,
      estado: "DISPONIBLE",
      costo: 12000,
      historialEstados: [{ estado: "DISPONIBLE", quien: "SISTEMA", motivo: "Generación por disponibilidad" }],
    });

    // 4. Dr. Gómez: Lunes 6/07 17:00 hs - Cardiología
    const fechaGomezTarde1 = fechaFija(6, 17, 0);
    await crearTurnoDisponible({ medico: drGomez, fecha: fechaGomezTarde1 });

    // 5. Dr. Gómez: Lunes 6/07 20:00 hs - Cardiología
    const fechaGomezTarde2 = fechaFija(6, 20, 0);
    await crearTurnoDisponible({ medico: drGomez, fecha: fechaGomezTarde2 });

    // --- FLUJO 3 (Cancelación de turno) ---
    // Dr. Martínez: Lunes de la semana subsiguiente 10:00 hs - CONFIRMADO
    // (Utilizamos la semana subsiguiente para evitar que se solape con el turno del Flujo 1)
    const fechaMartinezConf = getMondayAfterNext(10, 0);
    const turnoMartinezConf = await TurnoModel.create({
      medico: drMartinez._id,
      paciente: pacienteJuan._id,
      fechaHora: fechaMartinezConf,
      fechaHoraFin: new Date(fechaMartinezConf.getTime() + 30 * 60000),
      sede: sedeCentro._id,
      especialidad: cardiologia._id,
      practica: eco._id,
      estado: "CONFIRMADO",
      costo: 5000,
      historialEstados: [
        { estado: "DISPONIBLE", quien: "SISTEMA", motivo: "Generación por disponibilidad" },
        { estado: "RESERVADO", quien: "juan_perez", motivo: "Reserva de Paciente" },
        { estado: "CONFIRMADO", quien: "dr_martinez", motivo: "Confirmación de Médico" },
      ],
    });

    // --- CASO BORDE 1 (Reserva concurrente) ---
    // Dr. Martínez: Jueves 16/07 10:00 hs - DISPONIBLE (fuera del rango Flujo 1)
    const fechaMartinezConcurr = fechaFija(16, 10, 0);
    const turnoMartinezConcurr = await TurnoModel.create({
      medico: drMartinez._id,
      fechaHora: fechaMartinezConcurr,
      fechaHoraFin: new Date(fechaMartinezConcurr.getTime() + 30 * 60000),
      sede: sedeCentro._id,
      especialidad: cardiologia._id,
      practica: eco._id,
      estado: "DISPONIBLE",
      costo: 5000,
      historialEstados: [{ estado: "DISPONIBLE", quien: "SISTEMA", motivo: "Generación por disponibilidad" }],
    });

    // --- CASO BORDE 3 (Cancelación fuera de plazo < 1 hora) ---
    // Turno reservado para dentro de 30 minutos (para tirar error)
    const fechaMenosDeUnaHora = new Date();
    fechaMenosDeUnaHora.setMinutes(fechaMenosDeUnaHora.getMinutes() + 30);
    const turnoFueraPlazo = await TurnoModel.create({
      medico: drMartinez._id,
      paciente: pacienteJuan._id,
      fechaHora: fechaMenosDeUnaHora,
      fechaHoraFin: new Date(fechaMenosDeUnaHora.getTime() + 30 * 60000),
      sede: sedeCentro._id,
      especialidad: cardiologia._id,
      practica: eco._id,
      estado: "RESERVADO",
      costo: 5000,
      historialEstados: [
        { estado: "DISPONIBLE", quien: "SISTEMA", motivo: "Generación por disponibilidad" },
        { estado: "RESERVADO", quien: "juan_perez", motivo: "Reserva de Paciente" },
      ],
    });

    // --- CASO BORDE 4 (Modificación disponibilidad con turnos ya reservados) ---
    // Crearemos turnos adicionales para el próximo lunes:
    // - Lunes 09:00 hs: DISPONIBLE (deberá eliminarse cuando se modifique la disponibilidad)
    const fechaLunesDisp = getNextMonday(9, 0);
    const turnoLunesDisp = await TurnoModel.create({
      medico: drMartinez._id,
      fechaHora: fechaLunesDisp,
      fechaHoraFin: new Date(fechaLunesDisp.getTime() + 30 * 60000),
      sede: sedeCentro._id,
      especialidad: cardiologia._id,
      practica: eco._id,
      estado: "DISPONIBLE",
      costo: 5000,
      historialEstados: [{ estado: "DISPONIBLE", quien: "SISTEMA", motivo: "Generación por disponibilidad" }],
    });

    // - Lunes 13:00 hs: RESERVADO (deberá preservarse cuando se modifique la disponibilidad)
    const fechaLunesRes = getNextMonday(13, 0);
    const turnoLunesRes = await TurnoModel.create({
      medico: drMartinez._id,
      paciente: pacienteJuan._id,
      fechaHora: fechaLunesRes,
      fechaHoraFin: new Date(fechaLunesRes.getTime() + 30 * 60000),
      sede: sedeCentro._id,
      especialidad: cardiologia._id,
      practica: eco._id,
      estado: "RESERVADO",
      costo: 5000,
      historialEstados: [
        { estado: "DISPONIBLE", quien: "SISTEMA", motivo: "Generación por disponibilidad" },
        { estado: "RESERVADO", quien: "juan_perez", motivo: "Reserva de Paciente" },
      ],
    });

    // - Ayer 10:00 hs: DISPONIBLE (Turno pasado, no debe ser afectado por modificaciones de disponibilidad)
    const fechaPasada = new Date();
    fechaPasada.setDate(fechaPasada.getDate() - 1);
    fechaPasada.setHours(10, 0, 0, 0);
    const turnoPasado = await TurnoModel.create({
      medico: drMartinez._id,
      fechaHora: fechaPasada,
      fechaHoraFin: new Date(fechaPasada.getTime() + 30 * 60000),
      sede: sedeCentro._id,
      especialidad: cardiologia._id,
      practica: eco._id,
      estado: "DISPONIBLE",
      costo: 5000,
      historialEstados: [{ estado: "DISPONIBLE", quien: "SISTEMA", motivo: "Generación por disponibilidad" }],
    });

    // --- CASO BORDE 5 (Marcar como realizado un turno en estado incorrecto) ---
    // - Viernes 17/07 10:00 hs: CANCELADO (fuera del rango Flujo 1)
    const fechaViernesCancelado = fechaFija(17, 10, 0);
    const turnoViernesCancelado = await TurnoModel.create({
      medico: drMartinez._id,
      paciente: pacienteJuan._id,
      fechaHora: fechaViernesCancelado,
      fechaHoraFin: new Date(fechaViernesCancelado.getTime() + 30 * 60000),
      sede: sedeCentro._id,
      especialidad: cardiologia._id,
      practica: eco._id,
      estado: "CANCELADO",
      costo: 5000,
      historialEstados: [
        { estado: "DISPONIBLE", quien: "SISTEMA", motivo: "Generación por disponibilidad" },
        { estado: "RESERVADO", quien: "juan_perez", motivo: "Reserva de Paciente" },
        { estado: "CANCELADO", quien: "juan_perez", motivo: "Cancelado por el paciente" },
      ],
    });

    // - Viernes 17/07 11:00 hs: DISPONIBLE (fuera del rango Flujo 1)
    const fechaViernesDisp = fechaFija(17, 11, 0);
    const turnoViernesDisp = await TurnoModel.create({
      medico: drMartinez._id,
      fechaHora: fechaViernesDisp,
      fechaHoraFin: new Date(fechaViernesDisp.getTime() + 30 * 60000),
      sede: sedeCentro._id,
      especialidad: cardiologia._id,
      practica: eco._id,
      estado: "DISPONIBLE",
      costo: 5000,
      historialEstados: [{ estado: "DISPONIBLE", quien: "SISTEMA", motivo: "Generación por disponibilidad" }],
    });

    // --- TURNOS ADICIONALES (paginación - fuera del rango Flujo 1, desde 14/07) ---
    const turnosPaginacion = [
      { medico: drMartinez, dia: 14, hour: 9, min: 0 },
      { medico: drMartinez, dia: 14, hour: 10, min: 30 },
      { medico: draLopez, dia: 14, hour: 10, min: 0, practica: ecg },
      { medico: draLopez, dia: 14, hour: 11, min: 0, practica: ecg },
      { medico: drGarcia, dia: 15, hour: 15, min: 0, practica: eco, duracionMins: 45, costo: 12000 },
      { medico: drGarcia, dia: 15, hour: 16, min: 30, practica: eco, duracionMins: 45, costo: 12000 },
      { medico: drMartinez, dia: 16, hour: 11, min: 0 },
      { medico: drMartinez, dia: 17, hour: 9, min: 0 },
      { medico: drMartinez, dia: 17, hour: 12, min: 0 },
      { medico: draLopez, dia: 21, hour: 9, min: 30, practica: ecg },
      { medico: drGarcia, dia: 22, hour: 16, min: 0, practica: eco, duracionMins: 45, costo: 12000 },
      { medico: drMartinez, dia: 23, hour: 10, min: 0 },
    ];

    for (const turno of turnosPaginacion) {
      await crearTurnoDisponible({
        medico: turno.medico,
        fecha: fechaFija(turno.dia, turno.hour, turno.min),
        practica: turno.practica,
        duracionMins: turno.duracionMins,
        costo: turno.costo,
      });
    }

    // --- NOTIFICACIONES INICIALES (para poblar los paneles de notificaciones) ---
    // Notificación para Dr. Martínez sobre el turno del Flujo 3
    await NotificacionModel.create({
      destinatario: userMartinez._id.toString(),
      remitente: userJuan._id.toString(),
      mensaje: "El paciente Juan Pérez ha reservado un turno de Cardiología.",
      leida: false,
    });

    // Notificación leída para Juan Pérez
    await NotificacionModel.create({
      destinatario: userJuan._id.toString(),
      remitente: "SISTEMA",
      mensaje: "Bienvenido a Sweet Medical. Tu registro se ha completado.",
      leida: true,
    });

    console.log("¡Base de datos de EVALUACIÓN poblada con éxito!");
    console.log("\n--- DATOS DE ACCESO PARA LA EVALUACIÓN ---");
    console.log("Pacientes:");
    console.log("  1. Juan Pérez (Plan Oro - OSDE):");
    console.log("     Usuario: juan_perez / Contraseña: paciente123");
    console.log("  2. María Gómez (Plan Oro - OSDE):");
    console.log("     Usuario: maria_gomez / Contraseña: paciente123");
    console.log("  3. Carlos Particular (Sin Cobertura):");
    console.log("     Usuario: carlos_particular / Contraseña: paciente123");
    console.log("Médicos:");
    console.log("  1. Dr. Martínez (Cardiología - Sede Centro):");
    console.log("     Usuario: dr_martinez / Contraseña: medico123");
    console.log("  2. Dra. López (Cardiología / Electrocardiograma - Sede Centro):");
    console.log("     Usuario: dra_lopez / Contraseña: medico123");
    console.log("  3. Dr. García (Cardiología / Ecocardiograma - Sede Centro):");
    console.log("     Usuario: dr_garcia / Contraseña: medico123");
    console.log("  4. Dr. Roberto Gómez (Soporte legado):");
    console.log("     Usuario: dr_gomez / Contraseña: medico123");

    console.log("\n--- FECHAS SEEDADAS (para buscar/verificar en la demo) ---");
    console.log(`- Turno Dr. Gómez (DISPONIBLE - Flujo 1 / Cobertura TOTAL / Costo $0): ${fechaMartinezDisp.toLocaleString()}`);
    console.log(`- Turno Dr. Gómez (DISPONIBLE - Flujo 1 & 2 / Cobertura PARCIAL / Costo $3.500): ${fechaLopezDisp.toLocaleString()}`);
    console.log(`- Turno Dr. Gómez (DISPONIBLE - Flujo 1 / NO CUBIERTA / Costo $12.000): ${fechaGarciaDisp.toLocaleString()}`);
    console.log(`- Turno Dr. Gómez (DISPONIBLE - 6/07 17:00): ${fechaGomezTarde1.toLocaleString()}`);
    console.log(`- Turno Dr. Gómez (DISPONIBLE - 6/07 20:00): ${fechaGomezTarde2.toLocaleString()}`);
    console.log(`- Turnos adicionales para paginación (fuera del rango Flujo 1): ${turnosPaginacion.length} turnos desde 14/07`);
    console.log(`- Turno Dr. Martínez (CONFIRMADO - Flujo 3 Cancelación): ${fechaMartinezConf.toLocaleString()}`);
    console.log(
      `- Turno Dr. Martínez (DISPONIBLE - Caso Borde 1 Reserva Concurrente): ${fechaMartinezConcurr.toLocaleString()}`,
    );
    console.log(
      `- Turno Dr. Martínez (RESERVADO - Caso Borde 3 Cancelación <1h): ${fechaMenosDeUnaHora.toLocaleString()}`,
    );
    console.log(
      `- Turno Dr. Martínez (DISPONIBLE - Caso Borde 4 Modif. Disponibilidad): ${fechaLunesDisp.toLocaleString()}`,
    );
    console.log(
      `- Turno Dr. Martínez (RESERVADO - Caso Borde 4 Modif. Disponibilidad): ${fechaLunesRes.toLocaleString()}`,
    );
    console.log(`- Turno Dr. Martínez (DISPONIBLE en el pasado - Caso Borde 4): ${fechaPasada.toLocaleString()}`);
    console.log(
      `- Turno Dr. Martínez (CANCELADO - Caso Borde 5 Marcar Realizado Incorrecto): ${fechaViernesCancelado.toLocaleString()}`,
    );
    console.log(
      `- Turno Dr. Martínez (DISPONIBLE - Caso Borde 5 Marcar Realizado Incorrecto): ${fechaViernesDisp.toLocaleString()}`,
    );
  } catch (error) {
    console.error("Error poblando la base de datos de evaluación:", error);
  } finally {
    await mongoose.connection.close();
    console.log("Desconectado de MongoDB.");
    process.exit(0);
  }
};

seedDB();
