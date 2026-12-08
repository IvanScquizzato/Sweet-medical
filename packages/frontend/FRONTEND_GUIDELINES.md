# Guía de Desarrollo Frontend - Clínica

Este documento define los estándares arquitectónicos y de interfaz de usuario que **todos los desarrolladores** deben seguir al trabajar en el frontend de este proyecto. Mantener esta consistencia nos permite escalar más fácil e integrar el backend rápidamente sin reescribir vistas.

---

## 1. Librería de Componentes y Diseño (Ant Design)
Todo el sistema visual del proyecto está construido sobre **[Ant Design (antd)](https://ant.design/)**. 
* **Regla de oro:** NO crear componentes base desde cero (ej: no armar modales con HTML/CSS puro, no armar tablas a mano). Utilizar siempre los equivalentes importados de `antd` (`<Table>`, `<Modal>`, `<Button>`, `<Select>`, `<Form>`, etc.).
* Para iconos, utilizar exclusivamente `@ant-design/icons`.

## 2. Arquitectura de Carpetas (`src/`)
El proyecto está dividido en capas de responsabilidad claras:
* **`features/`**: Contiene los módulos principales de la aplicación (ej: `GestionServicios`, `GestionDisponibilidad`). Cada "página" principal debe ser una feature.
* **`services/`**: Única capa encargada de comunicarse con las APIs. **Está estrictamente prohibido** utilizar `fetch()` o `axios()` directamente adentro de un componente React.
* **`components/`**: Exclusivo para componentes compartidos (UI que se reusa en más de una feature).
* **`hooks/`**: Para lógica de React compartida (ej: validaciones complejas compartidas, manejo de sesión).
* **`utils/`**: Funciones puras de JavaScript (ej: formateo de fechas, manejo de moneda).

## 3. Capa de Servicios y Mocks
El desarrollo del frontend no debe bloquearse si el backend aún no expone un endpoint.
* **Uso de Mocks:** Si el endpoint no existe, se debe crear un archivo JSON dentro de `src/services/mocks/` con la estructura esperada de la base de datos.
* **Servicio Asíncrono:** El archivo en `services/` (ej: `practicasService.js`) debe exportar funciones asíncronas simulando latencia de red con `setTimeout`. Así, el día que el backend esté listo, *solo se modifica el archivo de servicio* para que apunte a `http://localhost:8000/...` y la vista de React seguirá funcionando sin cambios.

## 4. Estado de los Componentes (Loading)
Toda interacción asíncrona debe reflejar su estado visualmente:
* Usar la propiedad `loading={true}` en las tablas (`<Table>`) al hacer un fetch.
* Usar `confirmLoading={true}` en los Modales al guardar un formulario.
* Evitar que el usuario pueda hacer clic múltiples veces en un botón de guardado.

## 5. Bajas Lógicas (Soft Deletes)
El sistema no borra registros maestros (Especialidades, Prácticas). En lugar de usar verbos HTTP `DELETE` que eliminen físicamente, utilizamos el concepto de "baja lógica":
* En los datos existirá siempre un campo booleano: `activo: true | false`.
* La acción en las tablas no es "Eliminar", sino "Dar de Baja" o "Restaurar". Esto se maneja mediante un método `toggleStatus` en el servicio que invierte este valor.
* El componente `<Popconfirm>` de `antd` se debe usar siempre antes de dar de baja un registro para prevenir accidentes.

## 6. Formularios y Validaciones
* Utilizar siempre el hook `const [form] = Form.useForm()` de Ant Design.
* La recolección de datos se hace mediante validación integrada (`rules={[{ required: true }]}`) y llamando a `form.validateFields()` al momento de guardar.
* Mostrar notificaciones de éxito/error usando `message.success()` o `message.error()` provistos por `antd`.

---

## 7. Lineamientos de UX/UI y Experiencia de Usuario
El diseño debe apegarse estrictamente a los siguientes pilares para garantizar calidad:

### Interfaz Intuitiva y Aprendizaje Rápido
* **Claridad:** El diseño debe ser claro para usuarios sin experiencia. La navegación debe ser coherente y asegurar que el usuario llegue a la funcionalidad en pocos clics.
* **Patrones Reconocibles:** Seguir patrones de diseño comunes (similares a ecommerce) para el proceso de reserva de turnos, logrando que el usuario reconozca las funcionalidades al instante.
* **Textos Descriptivos:** Incluir descripciones cortas y placeholders visuales que guíen al usuario paso a paso.

### Feedback Visual y Notificaciones
* **Confirmaciones y Errores:** Toda interacción de escritura, guardado o borrado debe disparar notificaciones claras (`message.success`, `message.error`).
* **Indicadores de Carga:** El usuario jamás debe pensar que la app está inactiva o "congelada". Todo proceso asíncrono debe mostrar un loader (spinners) o skeletons visuales.

### Diseño Responsivo y Accesibilidad
* **Responsive 100%:** La app debe ser perfectamente funcional en Desktop, Tablets y Móviles. Elementos colapsables (como el Sidebar) y grillas fluidas son obligatorios.
* **Accesibilidad (a11y):** Asegurar buenos contrastes de color, uso correcto de etiquetas semánticas y ARIA tags, y soporte para navegación por teclado.
* **Touch-friendly:** En dispositivos móviles, los botones y áreas clickeables deben tener el tamaño suficiente para operarse con facilidad.

### Consistencia en la UI
* Los colores, tipografías y bordes deben mantenerse homogéneos en toda la aplicación. Se utilizará el sistema de diseño central de Ant Design para asegurar que los componentes reutilizables no generen confusión visual.
