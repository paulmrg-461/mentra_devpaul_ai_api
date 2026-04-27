# **Guía de Integración: Creando tu MiniApp para Mentra Glasses**

Esta guía te ayudará a crear una MiniApp en **MentraOS** que se conecte con tu `mentra_devpaul_ai_api` para dotar a tus gafas de inteligencia en tiempo real.

---

## **1. Configuración Inicial**

1.  **Registro:** Crea una cuenta en la [Mentra Developer Console](https://console.mentraglass.com/).
2.  **Entorno de Desarrollo:**
    - Instala **Node.js v20.x**.
    - Usa **bun** o **npm** para gestionar paquetes.
    - Clona el SDK de MentraOS desde el [repositorio oficial](https://github.com/Mentra-Community/MentraOS).

---

## **2. Crear la MiniApp en la Consola**

En el portal de desarrolladores:
1.  Haz clic en **"Create New MiniApp"**.
2.  Define el nombre (ej. `DevPaul AI Assistant`) y una descripción corta.
3.  Obtén tu **App ID**, lo necesitarás para el código.

---

## **3. Estructura del Código (TypeScript SDK)**

Tu MiniApp debe realizar tres tareas principales: capturar audio, enviarlo a la API y mostrar la respuesta.

### **Ejemplo de Implementación (`index.ts`):**

```typescript
import { MentraApp, GlassesIO } from '@mentra/sdk';

const API_URL = 'https://tu-api-desplegada.com/api/v1/query';

const app = new MentraApp({
  id: 'tu-app-id',
  name: 'DevPaul AI Assistant',
});

// Evento al presionar el botón de las gafas (ej. botón derecho)
app.onButtonPress('right', async () => {
  console.log('Iniciando captura de audio...');
  
  try {
    // 1. Capturar audio y convertir a texto (STT nativo de MentraOS)
    const transcript = await GlassesIO.captureTranscription();
    
    if (!transcript) {
      GlassesIO.displayMessage('No te escuché bien, intenta de nuevo.');
      return;
    }

    GlassesIO.displayMessage('Procesando...');

    // 2. Enviar a mentra_devpaul_ai_api
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: transcript }),
    });

    const data = await response.json();

    // 3. Mostrar respuesta en el display de las gafas
    if (data.response) {
      GlassesIO.displayMessage(data.response);
      // Opcional: Leer en voz alta
      GlassesIO.speak(data.response);
    }

  } catch (error) {
    console.error('Error en la integración:', error);
    GlassesIO.displayMessage('Error de conexión con DevPaul AI');
  }
});

app.run();
```

### **Ejemplo de Integración con Visión (Captura de Foto):**

Las Mentra Glasses permiten capturar fotos y enviarlas a la API. Aquí tienes cómo implementarlo:

```typescript
app.onButtonPress('left', async () => {
  try {
    GlassesIO.displayMessage('Capturando foto...');
    
    // 1. Capturar imagen en base64
    const photoBase64 = await GlassesIO.capturePhoto();
    
    if (!photoBase64) {
      GlassesIO.displayMessage('Error al capturar foto');
      return;
    }

    GlassesIO.displayMessage('Analizando...');

    // 2. Enviar a mentra_devpaul_ai_api para descripción visual
    const response = await fetch('https://tu-api.com/api/v1/analyze-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        image: photoBase64,
        prompt: 'Describe qué ves en esta imagen de forma muy breve.'
      }),
    });

    const data = await response.json();
    
    if (data.response) {
      GlassesIO.displayMessage(data.response);
      GlassesIO.speak(data.response);
    }
  } catch (error) {
    GlassesIO.displayMessage('Error de visión');
  }
});
```

## **4. Desarrollo Local con ngrok**

Dado que el servidor de MentraOS está en la nube, no puede acceder a tu `localhost` directamente. Para probar tu `mentra_devpaul_ai_api` localmente, debes usar un túnel:

1.  **Instalar ngrok:** Descárgalo desde [ngrok.com](https://ngrok.com/download).
2.  **Iniciar tu API:** En una terminal, ejecuta `npm run dev` (puerto 3000 por defecto).
3.  **Crear el túnel:** En otra terminal, ejecuta:
    ```bash
    ngrok http 3000
    ```
4.  **Configurar la URL:** Copia la URL generada (ej. `https://abc123.ngrok.io`) y úsala como `API_URL` en el código de tu MiniApp.

> **Importante:** Si usas la versión gratuita de ngrok, la URL cambiará cada vez que reinicies el proceso. Recuerda actualizarla en tu código o en la consola de Mentra.

---

## **5. Despliegue y Pruebas**

1.  **Local Testing:** Usa el simulador de MentraOS incluido en el SDK para probar el flujo sin necesidad de las gafas físicas inicialmente.
2.  **Sideloading:** Una vez que el código esté listo, puedes cargar la app en tus gafas a través de la consola de desarrollador seleccionando **"Deploy to My Devices"**.

---

## **5. Mejores Prácticas**

- **Concisión:** Las respuestas de Groq deben ser cortas, ya que el espacio en el display de las gafas es limitado.
- **Feedback Visual:** Siempre muestra un mensaje como "Escuchando..." o "Pensando..." para que el usuario sepa que la app está trabajando.
- **Manejo de Errores:** Asegúrate de manejar casos de falta de internet o fallos en la API de forma elegante.

---

Para más detalles técnicos, consulta la [Documentación Oficial de MentraOS](https://docs.mentraglass.com/).
