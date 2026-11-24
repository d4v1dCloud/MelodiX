# MelodiX

Lenguaje educativo inspirado en la música, con intérprete Java y una plataforma web en React.

## Módulo 1: página principal

El frontend está en `frontend/` y utiliza React, Vite y Lucide React. Incluye identidad visual propia, descripción del lenguaje, características, un ejemplo válido de sintaxis, copia al portapapeles, descarga del ejemplo `.mix` y diseño adaptable a móviles y computadoras.

Los accesos `#tutorial` y `#editor` abren avisos accesibles de los próximos módulos. El tutorial interactivo (módulo 2), el editor y la API Java (módulo 3) todavía no están implementados. No hay ejecución simulada en JavaScript. `sonar` imprime texto en el intérprete actual; no reproduce audio.

### Instalación y ejecución del frontend

Requiere Node.js 20.19+ o 22.12+ y npm.

```powershell
cd frontend
npm install
npm run dev
```

Abre la dirección local que imprime Vite (normalmente `http://127.0.0.1:5173`).

```powershell
npm run build
npm run preview
```

El primer comando genera la versión de producción en `frontend/dist/`; el segundo permite revisarla localmente. Las tipografías de Google Fonts son opcionales: si no hay conexión, se utilizan las fuentes de respaldo del sistema.

## Intérprete existente

- `src/main/antlr4/melodix/MelodiX.g4`: gramática ANTLR4.
- `src/main/java/melodix/`: intérprete, visitante y excepciones.
- `src/test/resources/test.mix`: ejemplos y pruebas de errores intencionales.

Requiere Java 21 y Maven. Para compilar: `mvn compile`. El punto de entrada es `melodix.Main`; busca los archivos en `src/test/resources/` y permite `--sin-arbol`. El ejemplo descargado puede copiarse a esa carpeta y ejecutarse pasando `primera-composicion.mix` a `Main`.

La página principal no requiere un backend. Para este módulo no se modificó la gramática ni la lógica del intérprete Java.

## Verificaciones del módulo 1

- Instalación de dependencias: `npm install`, sin vulnerabilidades reportadas por npm al instalar.
- Compilación de producción: `npm run build`, correcta.
- Servidor de desarrollo: respuesta HTTP 200.
- Revisión visual en Chrome con ventana amplia y reducida; la navegación cambia a menú compacto.
- Acceso al editor: abre el aviso de módulo pendiente; su botón lleva al ejemplo.
- Copia de código: muestra confirmación de copia al portapapeles.
- Ejemplo de la página: compilado y ejecutado con el lexer, parser y visitante Java existentes; sin errores sintácticos y con tres salidas de la melodía.

Estas comprobaciones corresponden al módulo 1; no sustituyen las pruebas de integración del editor y backend que se requieren en el módulo 3.
