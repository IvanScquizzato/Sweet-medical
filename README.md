Este repositorio es la base para el Trabajo Práctico de la materia **Desarrollo de Software (DDS)** de la carrera **Ingeniería en Sistemas de Información** de la **UTN FRBA**. Se trata de un **monorepo** que integra una aplicación frontend con Create React App y un backend con Express, facilitando el desarrollo y la gestión de ambos proyectos en un único entorno.

## 📦 Estructura del Proyecto

El monorepo está organizado de la siguiente manera:

```
.
├── packages/
│   ├── backend/        # Servidor Express.js
│   └── frontend/       # Aplicación React (Create React App)
├── package.json        # Configuración del monorepo (root)
├── README.md           # Este archivo
└── .env.example        # Ejemplo de configuración de variables de entorno
```

## ⚙️ Paquetes

Este monorepo utiliza **`npm workspaces`** para gestionar los diferentes paquetes.

### Backend (`packages/backend`)

El backend está construido con Express.js y utiliza las siguientes dependencias:

- **`express`**: El framework web para Node.js, utilizado para construir la API.
- **`cors`**: Middleware para Express que habilita Cross-Origin Resource Sharing (CORS), necesario para permitir que el frontend acceda al backend desde un origen diferente.
- **`dotenv`**: Carga variables de entorno desde un archivo `.env` en `process.env`. Es crucial para configurar el puerto del servidor y los orígenes permitidos.

La idea es dar lo mínimo para levantar el servidor, y que durante el desarrollo del TP se vayan agregando las dependencias necesarias.

### Frontend (`packages/frontend`)

El frontend es una aplicación de React generada con Create React App.

## 🚀 Inicio Rápido

Seguí estos pasos para poner en marcha el proyecto:

### 1\. Instalación de Dependencias

Desde la raíz del monorepo, ejecutá:

```bash
npm install
```

Esto instalará todas las dependencias para la raíz y para los paquetes `frontend` y `backend`.

### 2\. Configuración de Variables de Entorno

Crea un archivo `.env` en el directorio `packages/backend`. Puedes usar el archivo `.env.example` como plantilla.

```
# packages/backend/.env
ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
SERVER_PORT=3001
```

- **`ALLOWED_ORIGINS`**: Define los orígenes permitidos para las solicitudes CORS. Asegurate de incluir la URL donde se ejecuta tu frontend (por defecto, `http://localhost:3000` para Create React App). Cuando se haga el despliegue en nube acá se deberá incluir la URL donde se desplegó el frontend.
- **`SERVER_PORT`**: El puerto en el que se ejecutará el servidor backend (ej. `8000`).

### 3\. Ejecución de la Aplicación

Podés iniciar el frontend y el backend por separado o ambos a la vez:

**Documentación API disponible en http://localhost:${SERVER_PORT}/api-docs**


#### Ejecutar el Backend

```bash
npm run start:backend
```

Para el desarrollo con reinicio automático:

```bash
npm run dev:backend
```

#### Ejecutar el Frontend

```bash
npm run start:frontend
```

#### Ejecutar Ambos (Desarrollo)

Para iniciar el backend en modo `dev` y el frontend simultáneamente, usá:

```bash
npm run start:dev
```

### 4. Poblar la Base de Datos (Seeds)

El proyecto cuenta con scripts para poblar la base de datos con información inicial de prueba:

* **Semilla Estándar (General)**:
  ```bash
  npm run seed
  ```

* **Semilla de Evaluación (Demo Final & Casos Borde)**:
  Recomendado para la defensa y demo. Popula la base de datos con todos los usuarios (pacientes con cobertura, sin cobertura, médicos) y turnos con fechas relativas dinámicas específicos para probar los 3 flujos principales y los 6 casos de borde requeridos en la evaluación final.
  ```bash
  npm run seed:eval
  ```
  Al ejecutarse, la consola mostrará en detalle las credenciales de acceso para cada rol y las fechas de los turnos generados.

# Flujo de trabajo

## Estrategia utilizada: GitHub Flow

![Diagrama de la estrategia](docs/img/github-flow.png)

Para la gestión del código fuente se decidió utilizar GitHub Flow, un modelo de trabajo simple y efectivo que se adapta muy bien a equipos pequeños y proyectos con despliegues frecuentes.

Este flujo se basa en una única rama principal llamada main, que siempre contiene código estable y listo para producción. A partir de esta rama, cada nueva funcionalidad, corrección o mejora se desarrolla en una rama independiente, lo que permite trabajar de manera aislada sin afectar la estabilidad del proyecto.

Una vez que el desarrollo en la rama secundaria está completo, se realiza un Pull Request hacia main. Este proceso permite revisar los cambios, discutir mejoras y validar el funcionamiento antes de integrarlos. Finalmente, los cambios se fusionan (merge) en la rama principal.

### Notas a tener en cuenta

- **Nomenclatura de ramas**  
  Para mantener un repositorio ordenado y fácil de entender, se define una convención en el nombre de las ramas según el tipo de cambio:
  - `feature/{descripcion}` → para nuevas funcionalidades  
  - `fix/{descripcion}` → para correcciones menores  
  - `hotfix/{descripcion}` → para correcciones minimas instantaneas  

- **Flujo para nuevas funcionalidades (`feature/`)**  
  Cuando se desarrolla una nueva funcionalidad:
  1. Se crea una rama a partir de `main`
  2. Se realizan los cambios correspondientes
  3. Se abre un **Pull Request**
  4. Se revisa y valida el código
  5. Se realiza el **merge a `main`**

- **Flujo para correciones (`fix/`)**
  Mismo criterio que `feature/`

- **Flujo para hotfix (`hotfix/`)**  
  En caso de errores que requieren una solución inmediata:
  - Se permite realizar el **merge directo a `main` sin Pull Request**, priorizando la rapidez de resolución.
  - Este flujo debe utilizarse únicamente en situaciones urgentes.