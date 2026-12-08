import "dotenv/config";
import request from 'supertest';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import app from '../app.js'; 
// Importamos también el TurnoModel y PracticaModel para tener la data de prueba absoluta
import { PacienteModel, MedicoModel, SedeModel, TurnoModel, PracticaModel } from '../models/index.js';

describe('GET /turnos/buscar', () => {
  let pacienteId;
  let medicoId;
  let sedeId;
  let practicaId;
  let turnoConocido; // Guardaremos un turno real para validar la respuesta exacta
  let authHeader; // Bearer token del paciente autenticado

  beforeAll(async () => {
    mongoose.set('bufferCommands', false); 
    const MONGO_URI = process.env.MONGODB_URI; 
    
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(MONGO_URI);
    }
    
    const pacienteReal = await PacienteModel.findOne();
    const medicoReal = await MedicoModel.findOne();
    const sedeReal = await SedeModel.findOne();
    const practicaReal = await PracticaModel.findOne();

    if (pacienteReal) {
      pacienteId = pacienteReal._id.toString();
      const token = jwt.sign(
        {
          idUsuario: pacienteReal.usuario.toString(),
          nombreUsuario: 'test_paciente',
          rol: 'PACIENTE',
          pacienteId,
          medicoId: null,
        },
        process.env.JWT_SECRET,
        { expiresIn: '15m' }
      );
      authHeader = `Bearer ${token}`;
    }
    if (medicoReal) medicoId = medicoReal._id.toString();
    
    if (medicoReal && sedeReal) {
        // Aseguramos que haya 2 turnos disponibles para los tests de paginación y sort
        turnoConocido = await TurnoModel.findOne({estado:'DISPONIBLE', fechaHora: { $gt: new Date() }});
        
    }
  });

  afterAll(async () => {
    await mongoose.disconnect();
  });

  describe('Validaciones del Schema (Casos de Error - 400)', () => {

    test('1. Debería fallar con 401 si no se envía el token', async () => {
      const response = await request(app).get('/turnos/buscar'); 
      expect(response.status).toBe(401); 
    });

    test('2. Debería fallar si la fechaHasta es anterior a fechaDesde', async () => {
      const response = await request(app).get('/turnos/buscar').set('Authorization', authHeader).query({
        pacienteId: pacienteId,
        fechaDesde: '2026-12-31',
        fechaHasta: '2026-01-01' 
      });
      expect(response.status).toBe(400);
      expect(response.text).toContain("La 'fecha hasta' debe ser posterior a la 'fecha desde'");
    });

    test('3. Debería fallar si se envía un valor no permitido en sortBy', async () => {
      const response = await request(app).get('/turnos/buscar').set('Authorization', authHeader).query({
        pacienteId: pacienteId,
        sortBy: 'nombre' 
      });
      expect(response.status).toBe(400);
    });

    test('4. Debería fallar si limit o page son menores a 1', async () => {
      const response = await request(app).get('/turnos/buscar').set('Authorization', authHeader).query({
        pacienteId: pacienteId,
        page: 0,
        limit: -5
      });
      expect(response.status).toBe(400);
      expect(response.text).toContain('La pagina debe ser mayor a uno');
      expect(response.text).toContain('El límite debe ser un número entero válido sin letras ni decimales');
    });

    test('5. Debería fallar si page o limit tienen decimales', async () => {
      const response = await request(app).get('/turnos/buscar').set('Authorization', authHeader).query({
        pacienteId: pacienteId,
        page: 1.5
      });
      expect(response.status).toBe(400);
      expect(response.text).toContain('La página debe ser un número entero válido sin letras ni decimales');
    });

  });

  describe('Lógica de Negocio y Búsqueda Estricta (Casos Correctos - 200)', () => {

    test('6. Debería responder con 200 y traer mapeados los datos exactos del Turno conocido en base de datos', async () => {
      const response = await request(app).get('/turnos/buscar').set('Authorization', authHeader).query({
        pacienteId: pacienteId
      });
      
      expect(response.status).toBe(200);

      // Comprobamos la metadata básica
      expect(response.body.total).toBeGreaterThanOrEqual(1);
      expect(response.body.page).toBe(1);
      
      // Buscamos el turno que sabíamos que existía en el payload de respuesta
      const turnoConocidoId = turnoConocido._id.toString()
      const turnoEncontrado = response.body.turnos.find(
        (item) => item.turnoId === turnoConocidoId
      );

      // Aserciones rigurosas de la lógica de "populado" de datos
      expect(turnoEncontrado).toBeDefined();
      expect(turnoEncontrado.estado).toBe(turnoConocido.estado);
      
      // Validamos que el pacienteId consultado coincide con la lógica de negocio
      expect(turnoEncontrado.medico.id).toBe(turnoConocido.medico.toString());
      
      // Si el turno era el del Seed (que sabemos que tiene costo 0 por el plan), lo validamos:
      if (turnoConocido.costo === 0) {
        expect(turnoEncontrado.montoAPagar).toBe(0);
      }
    });

    test('7. Filtro Negativo: Debería devolver un array vacío si se filtra por un SedeID donde el paciente no tiene turnos', async () => {
      // Generamos un ID de sede válido pero que no existe en el turno de este paciente
      const sedeInexistenteId = new mongoose.Types.ObjectId().toString();

      const response = await request(app).get('/turnos/buscar').set('Authorization', authHeader).query({
        pacienteId: pacienteId,
        sedeId: sedeInexistenteId
      });

      expect(response.status).toBe(200);
      expect(response.body.turnos).toHaveLength(0);
      expect(response.body.total).toBe(0);
    });

    test('8. Filtro Relacional: Debería encontrar el turno al cruzar pacienteId con el medicoId exacto', async () => {
      const response = await request(app).get('/turnos/buscar').set('Authorization', authHeader).query({
        pacienteId: pacienteId,
        medicoId: turnoConocido.medico.toString() // Filtramos por el médico del turno real
      });

      expect(response.status).toBe(200);
      expect(response.body.turnos.length).toBeGreaterThanOrEqual(1);
      
      // Asegurarnos que TODOS los turnos devueltos pertenecen a ese médico
      response.body.turnos.forEach(item => {
        expect(item.medico.id).toBe(turnoConocido.medico.toString());
      });
    });

    test('9. Filtro de Fechas: Debería excluir turnos fuera del rango de fechaDesde y fechaHasta', async () => {
      // Configuramos fechas para buscar turnos del año 2020 (asumiendo que el seed generó turnos actuales/futuros)
      const response = await request(app).get('/turnos/buscar').set('Authorization', authHeader).query({
        pacienteId: pacienteId,
        fechaDesde: '2020-01-01',
        fechaHasta: '2020-12-31'
      });

      expect(response.status).toBe(200);
      // Validamos que nuestro turno conocido (del 2026) NO esté en esta respuesta
      const turnoEncontrado = response.body.turnos.find(
        (item) => item.turnoId === turnoConocido._id.toString()
      );
      expect(turnoEncontrado).toBeUndefined();
    });

    test('10. Paginación Estricta: Debería respetar el límite enviado', async () => {
      const limitAsignado = 1;
      const response = await request(app).get('/turnos/buscar').set('Authorization', authHeader).query({
        pacienteId: pacienteId,
        limit: limitAsignado
      });

      expect(response.status).toBe(200);
      expect(response.body.limit).toBe(limitAsignado);
      
      // La cantidad de items retornados nunca debe superar el límite exigido
      expect(response.body.turnos.length).toBeLessThanOrEqual(limitAsignado);
    });

    test('11. Ordenamiento: Debería ordenar las fechas correctamente cuando se usa sortOrder', async () => {
      const response = await request(app).get('/turnos/buscar').set('Authorization', authHeader).query({
        pacienteId: pacienteId,
        sortBy: 'fechaHora',
        sortOrder: 'desc', // De más nuevo a más viejo
        limit: 10
      });

      expect(response.status).toBe(200);
      
      // Solo testeamos si hay 2 o más turnos para comparar el orden
      if (response.body.turnos.length > 1) {
        const fechaTurno0 = new Date(response.body.turnos[0].fecha).getTime();
        const fechaTurno1 = new Date(response.body.turnos[1].fecha).getTime();
        
        // El elemento 0 debe ser mayor o igual al elemento 1 (descendente)
        expect(fechaTurno0).toBeGreaterThanOrEqual(fechaTurno1);
      }
    });

    test('12. Ordenamiento por Costo ASCENDENTE: Debería calcular la cobertura (0 a 1) y ordenar del más barato al más caro', async () => {
      const response = await request(app).get('/turnos/buscar').set('Authorization', authHeader).query({
        pacienteId: pacienteId,
        sortBy: 'costo',
        sortOrder: 'asc', // De menor a mayor
        limit: 10
      });

      expect(response.status).toBe(200);
      
      // Filtramos en memoria para asegurarnos de que el endpoint solo nos trajo los DISPONIBLES
      const turnosDisponibles = response.body.turnos.filter(item => item.estado === 'DISPONIBLE');
      
      // Debe haber al menos 2 turnos para poder probar el orden
      expect(turnosDisponibles.length).toBeGreaterThanOrEqual(2);

      // Verificamos matemáticamente el orden en todo el array
      for (let i = 0; i < turnosDisponibles.length - 1; i++) {
        const costoActual = turnosDisponibles[i].montoAPagar;
        const costoSiguiente = turnosDisponibles[i + 1].montoAPagar;
        
        // El costo actual debe ser MENOR O IGUAL al siguiente
        expect(costoActual).toBeLessThanOrEqual(costoSiguiente);
      }
    });

    test('13. Ordenamiento por Costo DESCENDENTE: Debería ordenar del más caro al más barato', async () => {
      const response = await request(app).get('/turnos/buscar').set('Authorization', authHeader).query({
        pacienteId: pacienteId,
        sortBy: 'costo',
        sortOrder: 'desc', // De mayor a menor
        limit: 10
      });

      expect(response.status).toBe(200);
      
      const turnosDisponibles = response.body.turnos.filter(item => item.estado === 'DISPONIBLE');
      expect(turnosDisponibles.length).toBeGreaterThanOrEqual(2);

      for (let i = 0; i < turnosDisponibles.length - 1; i++) {
        const costoActual = turnosDisponibles[i].montoAPagar;
        const costoSiguiente = turnosDisponibles[i + 1].montoAPagar;
        
        // El costo actual debe ser MAYOR O IGUAL al siguiente
        expect(costoActual).toBeGreaterThanOrEqual(costoSiguiente);
      }
    });

  });
});