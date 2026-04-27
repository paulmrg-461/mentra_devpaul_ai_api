# **mentra_devpaul_ai_api**

## **Descripción**

`mentra_devpaul_ai_api` es la API de backend diseñada para integrarse con las **Mentra Glasses** y potenciar su inteligencia mediante la inferencia de baja latencia de **Groq**. La API recibe transcripciones de audio directamente desde las gafas y utiliza modelos de lenguaje avanzados para interpretar y responder a las preguntas del usuario en tiempo real.

---

## **Arquitectura del Proyecto**

Este proyecto sigue estrictamente los principios de **Clean Architecture** y **SOLID**, como se detalla en el archivo `ARCHITECTURE.md`. Las capas están separadas para garantizar la mantenibilidad y testabilidad:

- **`src/presentation`**: Controladores, rutas y manejo de peticiones HTTP.
- **`src/domain`**: Entidades centrales, casos de uso (Lógica de negocio pura) e interfaces de repositorios.
- **`src/data`**: Implementaciones de acceso a datos, clientes de APIs externas (como el cliente de Groq) y modelos.
- **`src/infrastructure`**: Configuración, estrategias de reintentos, plugins de servidor y gestión de CORS.

### **Composition Root**
Todas las dependencias se inyectan desde `src/index.ts` (Composition Root). Las rutas reciben sus dependencias mediante un grafo construido en el punto de entrada, nunca instancian objetos directamente.

---

## **Integración con Mentra Glasses**

Para aprender cómo crear tu propia MiniApp e integrarla con esta API, consulta nuestra **[Guía de Integración de MiniApps](file:///c:/Users/paulm/Documents/dev-projects/IAAplicada/OMIGlasses/mentra_devpaul_ai_api/MENTRA_APP_GUIDE.md)**.

1.  **Captura de Audio:** Las Mentra Glasses capturan el audio a través de sus micrófonos.
2.  **STT (Speech-To-Text):** El audio se transcribe a texto mediante MentraOS o una MiniApp de Mentra.
3.  **Llamada a la API:** La MiniApp envía el texto transcrito a `mentra_devpaul_ai_api` mediante un endpoint `POST`.
4.  **Inferencia con Groq:** La API utiliza el SDK de Groq para obtener una respuesta rápida e inteligente.
5.  **Respuesta Visual/Auditiva:** El resultado se devuelve a las gafas para su visualización o reproducción sonora.

---

## **Tecnologías Utilizadas**

- **Runtime:** Node.js (v20+)
- **Lenguaje:** TypeScript
- **Inferencia de IA:** Groq (OpenAI Compatible)
- **Framework Web:** Fastify / Express.js
- **Testing:** Vitest / Jest (Enfoque TDD)
- **Validación de Datos:** Zod

---

## **Configuración y Desarrollo**

### **Requisitos Previos**

- [Node.js](https://nodejs.org/) (v20+)
- Una clave de API de [GroqCloud](https://console.groq.com/)

### **Instalación**

```bash
npm install
# o con bun
bun install
```

### **Variables de Entorno**

Crea un archivo `.env` en la raíz del proyecto:

```env
GROQ_API_KEY=tu_clave_de_api_de_groq
PORT=3000
NODE_ENV=development
CORS_ORIGINS=*
MAX_QUERY_LENGTH=10000
MAX_BASE64_SIZE=10485760
MAX_PROMPT_LENGTH=5000
TEXT_MODEL=llama-3.3-70b-versatile
VISION_MODEL=meta-llama/llama-4-scout-17b-16e-instruct
AI_SYSTEM_PROMPT=Eres un asistente inteligente para unas gafas Mentra Glasses. Responde de forma concisa y útil.
AI_LANGUAGE_PROMPT= Responde siempre en español.
AI_DEFAULT_IMAGE_PROMPT=Describe esta imagen de forma concisa.
AI_MAX_RETRIES=5
AI_RETRY_BASE_DELAY_MS=1000
```

#### **Descripción de Variables**

| Variable | Descripción | Por Defecto |
|----------|-------------|-------------|
| `GROQ_API_KEY` | Clave de API de Groq | *(requerida)* |
| `PORT` | Puerto del servidor | `3000` |
| `CORS_ORIGINS` | Dominios permitidos (separados por coma) | `*` |
| `MAX_QUERY_LENGTH` | Máximo caracteres en consulta | `10000` |
| `MAX_BASE64_SIZE` | Máximo bytes para imagen | `10485760` (10MB) |
| `MAX_PROMPT_LENGTH` | Máximo caracteres en prompt de imagen | `5000` |
| `TEXT_MODEL` | Modelo para consultas de texto | `llama-3.3-70b-versatile` |
| `VISION_MODEL` | Modelo para análisis de imagen | `meta-llama/llama-4-scout-17b-16e-instruct` |
| `AI_SYSTEM_PROMPT` | Prompt del sistema | *(ver ejemplo)* |
| `AI_LANGUAGE_PROMPT` | Instrucción de idioma | ` Responde siempre en español.` |
| `AI_DEFAULT_IMAGE_PROMPT` | Prompt por defecto para imágenes | `Describe esta imagen de forma concisa.` |
| `AI_MAX_RETRIES` | Reintentos máximos para errores 429/503 | `5` |
| `AI_RETRY_BASE_DELAY_MS` | Delay base para reintentos (ms) | `1000` |

---

## **Documentación de la API**

### **Endpoints**

#### **1. Consulta de IA**
Procesa una consulta de texto y devuelve una respuesta generada por Groq.

- **URL:** `/api/v1/query`
- **Método:** `POST`
- **Cuerpo de la Petición (JSON):**
  ```json
  {
    "query": "string" // (Requerido) El texto capturado por las gafas.
  }
  ```
- **Respuesta Exitosa (200 OK):**
  ```json
  {
    "response": "string" // La respuesta generada por el asistente de IA.
  }
  ```
- **Error de Validación (400 Bad Request):**
  ```json
  {
    "error": "Petición inválida",
    "details": { ... }
  }
  ```
- **Error del Servidor (500 Internal Server Error):**
  ```json
  {
    "error": "Error interno del servidor",
    "message": "string"
  }
  ```

#### **2. Análisis de Imagen (Visión)**
Recibe una imagen en base64 y devuelve una descripción de la misma.

- **URL:** `/api/v1/analyze-image`
- **Método:** `POST`
- **Cuerpo de la Petición (JSON):**
  ```json
  {
    "image": "string", // (Requerido) Imagen codificada en base64.
    "prompt": "string" // (Opcional) Instrucción específica para el análisis.
  }
  ```
- **Respuesta Exitosa (200 OK):**
  ```json
  {
    "response": "string" // Descripción o respuesta visual de la IA.
  }
  ```

#### **3. Estado del Servidor**
Verifica si la API está funcionando correctamente.

- **URL:** `/health`
- **Método:** `GET`
- **Respuesta Exitosa (200 OK):**
  ```json
  {
    "status": "ok",
    "timestamp": "2026-03-21T13:25:00.000Z"
  }
  ```

---

### **Ejemplos de Uso (cURL)**

#### **Realizar una consulta:**
```bash
curl -X POST http://localhost:3000/api/v1/query \
     -H "Content-Type: application/json" \
     -d '{"query": "¿Cuál es la capital de Francia?"}'
```

#### **Verificar salud de la API:**
```bash
curl http://localhost:1717/health
```

---

## **Pruebas con Postman**

Para probar la API desde **Postman**, sigue estos pasos:

### **1. Configuración de la Consulta (Texto)**
- **Método:** `POST`
- **URL:** `http://localhost:1717/api/v1/query`
- **Headers:** `Content-Type: application/json`
- **Body (raw JSON):**
  ```json
  {
    "query": "¿Qué puedes decirme sobre las Mentra Glasses?"
  }
  ```

### **2. Configuración de Visión (Imagen)**
- **Método:** `POST`
- **URL:** `http://localhost:1717/api/v1/analyze-image`
- **Headers:** `Content-Type: application/json`
- **Body (raw JSON):**
  ```json
  {
    "image": "DATA_BASE64_DE_TU_IMAGEN",
    "prompt": "Describe qué ves en esta imagen."
  }
  ```
  *(Nota: Para obtener el base64 de una imagen, puedes usar herramientas online o un script rápido en Node.js).*

---

## **Contribución**

Siga los estándares de **Conventional Commits** y asegúrese de que todo el código pase los tests de **TDD** antes de realizar un Pull Request.

---

## **Licencia**

Este proyecto está bajo la Licencia MIT.
