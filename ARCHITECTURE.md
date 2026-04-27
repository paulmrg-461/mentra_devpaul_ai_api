# **ARCHITECTURE.md**

## **Leyes Inquebrantables del Proyecto**

Este documento define las reglas estrictas de arquitectura, patrones y estándares que deben seguirse en el desarrollo de **mentra_devpaul_ai_api**. Cualquier desviación está estrictamente prohibida.

---

### **1. Arquitectura y Patrones**

- **Arquitectura:** Clean Architecture (Arquitectura Limpia).
  - **Capas:**
    - `Presentation`: Controladores y rutas (Fastify).
    - `Domain`: Entidades, interfaces de repositorios y casos de uso (Lógica de negocio pura).
    - `Data`: Implementaciones de repositorios, clientes de APIs externas (Groq, MentraOS) y modelos de base de datos.
    - `Infrastructure`: Configuración, estrategias de reintentos, plugins de servidor y gestión de CORS.
- **Principios:** SOLID, DRY (Don't Repeat Yourself), KISS (Keep It Simple, Stupid).
- **Patrones de Diseño:**
  - **Dependency Injection:** Todas las dependencias deben ser inyectadas. El **Composition Root** se encuentra en `src/index.ts`, donde se construye el grafo de dependencias y se inyecta en las rutas.
  - **Repository Pattern:** Para el acceso a datos y APIs externas.
  - **Strategy Pattern:** Para reintentos con backoff exponencial (`ExponentialBackoffRetry`).
  - **Factory Pattern:** Para la creación de objetos complejos si es necesario.

---

### **2. Stack Tecnológico**

- **Lenguaje:** TypeScript (v5.x).
- **Runtime:** Node.js (v20.x+).
- **Framework Web:** Express.js o Fastify (se prefiere Fastify por rendimiento).
- **Inferencia de IA:** Groq SDK (OpenAI compatible).
- **Gestión de Dependencias:** `npm` o `bun` (se prefiere `bun` para velocidad).
- **Testing:** Jest o Vitest para TDD (Unit, Integration, Security).

---

### **3. Test-Driven Development (TDD)**

- **Obligatorio:** Escribir los tests antes de la implementación.
- **Cobertura Mínima:** 90% en la capa de `Domain`.
- **Tipos de Tests:**
  - **Success Cases:** Comportamiento esperado.
  - **Failure Cases:** Manejo de errores e inputs inválidos.
  - **Security Cases:** Validación de inputs y protección contra ataques comunes.

---

### **4. Convenciones de Código**

- **Naming:** CamelCase para variables y funciones, PascalCase para clases e interfaces.
- **Commits:** Seguir el estándar de **Conventional Commits** (`feat:`, `fix:`, `docs:`, `test:`, `chore:`).
- **Documentación:** Todo módulo nuevo debe estar documentado en el `README.md`.

---

### **5. Seguridad, Rendimiento y Costos**

- **Groq (Plan Developer):**
  - **Optimización de Tokens:** Dado que el plan es *pay-per-token*, se debe minimizar el uso de prompts innecesariamente largos.
  - **Monitoreo:** Todas las llamadas a la IA deben registrar el consumo de tokens (`prompt_tokens`, `completion_tokens`) en los logs para auditoría de costos.
  - **Manejo de Errores:** Implementar reintentos con backoff exponencial para errores de capacidad (503) y límites de tasa (429), incluso en planes de pago. La estrategia de reintentos está encapsulada en `ExponentialBackoffRetry` (Strategy Pattern).
  - **Fallbacks:** Mantener modelos de respaldo para asegurar la disponibilidad continua del servicio.
- **Validación:** Uso estricto de esquemas de validación (Zod) en los controladores + validación de límites en los casos de uso:
  - `MAX_QUERY_LENGTH`: 10,000 caracteres por defecto.
  - `MAX_BASE64_SIZE`: 10 MB por defecto.
  - `MAX_PROMPT_LENGTH`: 5,000 caracteres por defecto.
- **CORS:** Configurable mediante `CORS_ORIGINS` en `.env`. En producción, restringir a dominios específicos de Mentra.
- **Request ID Tracking:** Cada petición recibe un ID único para tracing en logs.
- **Variables de Entorno:** Nunca subir secretos al repositorio; usar archivos `.env` (gestionados con `dotenv`). Todos los secretos y parámetros configurables están centralizados en `infrastructure/config`.
