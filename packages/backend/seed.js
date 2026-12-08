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
} from "./src/models/index.js";
import { DiaSemana } from "./src/domain/enums/DiaSemana.js";

const MONGO_URI = process.env.MONGODB_URI;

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
    ]);

    console.log("Creando Usuarios...");
    const userMedico = await UsuarioModel.create({
      nombreUsuario: "dr_gomez",
      password: await bcrypt.hash("medico123", 10),
    });
    const userPaciente = await UsuarioModel.create({
      nombreUsuario: "juan_perez",
      password: await bcrypt.hash("paciente123", 10),
    });

    console.log("Creando Especialidades, Prácticas y Sedes...");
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
    const dermatologia = await EspecialidadModel.create({
      nombre: "Dermatología",
      duracionTurnoEnMins: 25,
      costoConsulta: 4000,
      activo: false,
    });

    const ecg = await PracticaModel.create({
      codigo: "PR-ECG-01",
      nombre: "Electrocardiograma",
      duracionTurnoEnMins: 15,
      costo: 2000,
    });
    const eco = await PracticaModel.create({
      codigo: "PR-ECO-02",
      nombre: "Ecocardiograma",
      duracionTurnoEnMins: 45,
      costo: 10000,
    });
    const rx = await PracticaModel.create({
      codigo: "PR-RX-03",
      nombre: "Radiografía de Tórax",
      duracionTurnoEnMins: 10,
      costo: 6000,
    });
    const lab = await PracticaModel.create({
      codigo: "PR-LAB-04",
      nombre: "Análisis de Sangre",
      duracionTurnoEnMins: 10,
      costo: 4500,
      activo: false,
    });

    const sedeCentro = await SedeModel.create({ nombre: "Sede Centro", direccion: "Av. Corrientes 1234, CABA" });
    const sedeNorte = await SedeModel.create({ nombre: "Sede Norte", direccion: "Av. Cabildo 4567, CABA" });

    SedeModel.create({ nombre: "Sede Belgrano", direccion: "Av. Cabildo 1234, CABA" });
    SedeModel.create({ nombre: "Sede Palermo", direccion: "Av. Santa Fe 3210, CABA" });
    SedeModel.create({ nombre: "Sede Recoleta", direccion: "Av. Callao 1500, CABA" });
    SedeModel.create({ nombre: "Sede Caballito", direccion: "Av. Rivadavia 5000, CABA" });
    SedeModel.create({ nombre: "Sede Flores", direccion: "Av. Carabobo 400, CABA" });
    SedeModel.create({ nombre: "Sede Microcentro", direccion: "Florida 250, CABA" });
    SedeModel.create({ nombre: "Sede San Telmo", direccion: "Defensa 1000, CABA" });
    SedeModel.create({ nombre: "Sede Puerto Madero", direccion: "Alicia Moreau de Justo 500, CABA" });
    SedeModel.create({ nombre: "Sede Liniers", direccion: "Av. Rivadavia 11000, CABA" });
    SedeModel.create({ nombre: "Sede Villa Devoto", direccion: "Av. San Martín 6500, CABA" });
    SedeModel.create({ nombre: "Sede Villa Urquiza", direccion: "Av. Triunvirato 4500, CABA" });
    SedeModel.create({ nombre: "Sede Saavedra", direccion: "Av. Balbín 3500, CABA" });
    SedeModel.create({ nombre: "Sede Núñez", direccion: "Av. del Libertador 6500, CABA" });
    SedeModel.create({ nombre: "Sede Colegiales", direccion: "Av. Federico Lacroze 3000, CABA" });
    SedeModel.create({ nombre: "Sede Chacarita", direccion: "Av. Corrientes 6000, CABA" });
    SedeModel.create({ nombre: "Sede Almagro", direccion: "Av. Medrano 500, CABA" });
    SedeModel.create({ nombre: "Sede Boedo", direccion: "Av. San Juan 3500, CABA" });
    SedeModel.create({ nombre: "Sede Barracas", direccion: "Av. Montes de Oca 800, CABA" });
    SedeModel.create({ nombre: "Sede Retiro", direccion: "Av. Leandro N. Alem 1000, CABA" });
    SedeModel.create({ nombre: "Sede Mataderos", direccion: "Av. Juan Bautista Alberdi 6000, CABA" });
    SedeModel.create({ nombre: "Sede Parque Patricios", direccion: "Av. Caseros 2800, CABA" });
    SedeModel.create({ nombre: "Sede Vicente López", direccion: "Av. Maipú 1500, Vicente López" });
    SedeModel.create({ nombre: "Sede Olivos", direccion: "Av. del Libertador 2500, Olivos" });
    SedeModel.create({ nombre: "Sede San Isidro", direccion: "Av. Centenario 500, San Isidro" });
    SedeModel.create({ nombre: "Sede Avellaneda", direccion: "Av. Mitre 1000, Avellaneda" });
    SedeModel.create({ nombre: "Sede Lanús", direccion: "Av. Hipólito Yrigoyen 4000, Lanús" });
    SedeModel.create({ nombre: "Sede Lomas de Zamora", direccion: "Av. Meeks 500, Lomas de Zamora" });
    SedeModel.create({ nombre: "Sede Quilmes", direccion: "Peatonal Rivadavia 200, Quilmes" });
    SedeModel.create({ nombre: "Sede Morón", direccion: "Av. Rivadavia 18000, Morón" });
    console.log("Creando Planes...");
    const planOro = await PlanModel.create({
      nombre: "Plan Oro Plus",
      coberturasEspecialidad: [{ especialidad: cardiologia._id, nivel: "Total", porcentaje: 0 }],
      coberturasPractica: [
        { practica: ecg._id, nivel: "Parcial", porcentaje: 0.5 },
        { practica: eco._id, nivel: "Parcial", porcentaje: 0.8 },
      ],
    });

    console.log("Creando Obras Sociales...");
    const osde = await ObraSocialModel.create({
      nombre: "OSDE",
      planes: [planOro._id],
    });

    console.log("Creando Médicos y Pacientes...");
    const medico = await MedicoModel.create({
      _id: "6a4a90c5ac0ce2b18f3d5762",
      usuario: userMedico._id,
      matricula: "MN-123456",
      nombre: "Dr. Roberto Gómez",
      especialidades: [cardiologia._id, pediatria._id],
      practicas: [ecg._id, eco._id, rx._id],
      sedes: [sedeCentro._id, sedeNorte._id],
      disponibilidades: [
        { diaSemana: DiaSemana.LUNES, horaDesde: "08:00", horaHasta: "14:00", sede: sedeCentro._id },
        { diaSemana: DiaSemana.MARTES, horaDesde: "08:00", horaHasta: "12:00", sede: sedeCentro._id },
        { diaSemana: DiaSemana.MIERCOLES, horaDesde: "14:00", horaHasta: "20:00", sede: sedeCentro._id },
        { diaSemana: DiaSemana.JUEVES, horaDesde: "08:00", horaHasta: "12:00", sede: sedeCentro._id },
        { diaSemana: DiaSemana.VIERNES, horaDesde: "09:00", horaHasta: "13:00", sede: sedeCentro._id },
      ],
    });

    const paciente = await PacienteModel.create({
      _id: "6a4a90c5ac0ce2b18f3d5768",
      usuario: userPaciente._id,
      dni: "30123456",
      nombre: "Juan Perez",
      obraSocial: osde._id,
      plan: planOro._id,
    });

    console.log("Creando Turnos Disponibles para testear ordenamiento por costo...");
    const mañana = new Date();
    mañana.setDate(mañana.getDate() + 1);

    // Turno 1: Práctica ECG + Cardiología
    await TurnoModel.create({
      medico: medico._id,
      paciente: paciente._id,
      fechaHora: new Date(mañana.setHours(9, 0, 0, 0)),
      sede: sedeCentro._id,
      practica: ecg._id,
      especialidad: cardiologia._id,
      estado: "DISPONIBLE",
      costo: 2000,
    });

    // Turno 2: Práctica ECO + Cardiología
    await TurnoModel.create({
      medico: medico._id,
      paciente: paciente._id,
      fechaHora: new Date(mañana.setHours(10, 0, 0, 0)),
      sede: sedeCentro._id,
      practica: eco._id,
      especialidad: cardiologia._id,
      estado: "DISPONIBLE",
      costo: 10000,
    });

    // Turno 3: Solo Especialidad (Cardiología)
    await TurnoModel.create({
      medico: medico._id,
      paciente: paciente._id,
      fechaHora: new Date(mañana.setHours(11, 0, 0, 0)),
      sede: sedeCentro._id,
      practica: rx._id,
      especialidad: cardiologia._id,
      estado: "DISPONIBLE",
      costo: 5000,
    });

    console.log("Creando Turnos para probar cancelación...");
    const turnoEn30Min = new Date();
    turnoEn30Min.setMinutes(turnoEn30Min.getMinutes() + 30);
    await TurnoModel.create({
      _id: "6a4a90c5ac0ce2b18f3d576c",
      medico: medico._id,
      paciente: paciente._id,
      fechaHora: turnoEn30Min,
      sede: sedeCentro._id,
      practica: ecg._id,
      especialidad: cardiologia._id,
      estado: "RESERVADO",
      costo: 2000,
    });

    const turnoEn1h30Min = new Date();
    turnoEn1h30Min.setMinutes(turnoEn1h30Min.getMinutes() + 90);
    await TurnoModel.create({
      _id: "6a4a90c5ac0ce2b18f3d576d",
      medico: medico._id,
      paciente: paciente._id,
      fechaHora: turnoEn1h30Min,
      sede: sedeCentro._id,
      practica: eco._id,
      especialidad: cardiologia._id,
      estado: "RESERVADO",
      costo: 10000,
    });

    const turnoEn2h = new Date();
    turnoEn2h.setHours(turnoEn2h.getHours() + 2);
    await TurnoModel.create({
      _id: "6a4a90c5ac0ce2b18f3d576e",
      medico: medico._id,
      paciente: paciente._id,
      fechaHora: turnoEn2h,
      sede: sedeNorte._id,
      practica: rx._id,
      especialidad: cardiologia._id,
      estado: "RESERVADO",
      costo: 5000,
    });

    console.log("¡Base de datos poblada con éxito!");
    console.log("   Especialidades activas: Cardiología, Pediatría");
    console.log("   Especialidades inactivas: Dermatología");
    console.log("   Prácticas activas: Electrocardiograma, Ecocardiograma, Radiografía de Tórax");
    console.log("   Prácticas inactivas: Análisis de Sangre");
    console.log("   Disponibilidad: Lunes a Viernes con distintos horarios");
    console.log("   Credenciales de prueba:");
    console.log("     Médico   -> usuario: dr_gomez   / password: medico123");
    console.log("     Paciente -> usuario: juan_perez / password: paciente123");
  } catch (error) {
    console.error("Error poblando la base de datos:", error);
  } finally {
    await mongoose.connection.close();
    console.log("Desconectado de MongoDB.");
    process.exit(0);
  }
};

seedDB();
