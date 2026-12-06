# API local de MelodiX

El servidor escucha exclusivamente en `127.0.0.1:8080`. Vite redirige `/api` al servidor Java; desarrollo usa el puerto 5173 y preview el 4173.

## Salud

`GET /api/health` devuelve `status: "ok"`, el nombre del intérprete y el límite de ejecución.

## Ejecutar

`POST /api/execute`, con `Content-Type: application/json`:

```json
{
  "source": "inicio partitura >> Do4 -> tono : nota . tono escuchar . tono sonar . <<",
  "input": "Re4"
}
```

`source` es obligatorio y debe contener texto no vacío. `input` es opcional y contiene las líneas de entrada para `escuchar`, en su orden de consumo. La ausencia de una entrada provoca el mismo error lógico que en el intérprete local. El servidor no agrega valores ni vuelve a ejecutar el programa para pedir entradas.

Una solicitud válida devuelve HTTP 200 tanto para un programa correcto como para un error del lenguaje:

```json
{
  "success": true,
  "output": "Re4",
  "logs": "...registro original del intérprete...",
  "errors": [],
  "exitCode": 0,
  "timedOut": false,
  "truncated": false,
  "durationMs": 180
}
```

`output` reúne los valores impresos por `sonar`; `logs` conserva también declaraciones, cálculos, peticiones de entrada y errores originales. La consola web permite consultar ambos. Se conserva la salida de las instrucciones válidas, incluidas las posteriores a un error. Cada instrucción inválida se descarta sin guardar su resultado. Los ciclos con errores terminan después de revisar las instrucciones de esa vuelta; no se repiten los mismos fallos. Solo se evalúa la rama seleccionada en cada decisión. Si hay errores léxicos o sintácticos, se reúnen los diagnósticos de ANTLR y no se ejecuta el árbol inválido.

Cada error incluye `type`, `message` y, si están disponibles, `line` y `column` (a partir de 1). Los errores semánticos, lógicos y matemáticos del Visitor conservan su línea original; los errores léxicos y sintácticos incluyen columna. Tipos: `lexico`, `sintactico`, `semantico`, `logico`, `matematico`, `tiempo`, `limite` y `ejecucion`.

### Errores de transporte

| HTTP | Causa |
| --- | --- |
| 400 | JSON inválido, tipos incorrectos o código vacío |
| 403 | Origen de navegador no permitido |
| 404 | Ruta desconocida |
| 405 | Método incorrecto |
| 413 | Solicitud, código o entradas demasiado grandes |
| 415 | Content-Type distinto de application/json |
| 429 | Dos programas ya se están ejecutando |
| 500 / 503 | No se pudo iniciar el proceso o se interrumpió el servidor |

Estas respuestas incluyen `message`. Los errores del programa no se confunden con fallos de conexión.

## Adaptaciones y límites

Se agregaron `melodix.web.ApiServer` y `melodix.web.InterpreterWorker`. Se conserva la gramática y las clases de excepciones. `Main` y el Visitor permiten reunir varios diagnósticos sin terminar en el primer error.

1. La API recibe JSON y crea una JVM independiente para cada programa.
2. El Worker lee el código con `CharStreams.fromString`, realiza el análisis léxico y sintáctico con las clases ANTLR existentes y evita ejecutar un árbol con errores.
3. Las entradas suministradas se conectan a `System.in` antes de construir el Visitor; su `Scanner` sigue leyendo una línea por instrucción.
4. El Worker llama al Visitor, que captura las excepciones por instrucción. Al terminar devuelve código 1 si encontró errores, 2 si falló el análisis léxico o sintáctico y 0 si terminó correctamente. El servidor permanece disponible.
5. La API captura el registro, organiza los diagnósticos y devuelve JSON. El Worker configura sus streams explícitamente en UTF-8 para conservar los acentos también en Windows.

Cada proceso tiene 64 MiB de heap y un límite de ejecución de 3 segundos. La API limita el código a 64 KiB, las entradas a 16 KiB, el cuerpo JSON a 128 KiB y el registro capturado a 64 KiB. Permite dos ejecuciones simultáneas, sin compartir variables ni entradas. Si se supera tiempo o salida se destruye el proceso y se informa el límite alcanzado.

La cancelación del frontend aborta la solicitud HTTP; el proceso Java, si ya había comenzado, finaliza por sí mismo o por los límites del servidor. No se presenta como una terminación instantánea garantizada.

Es una aplicación de desarrollo local, no un servicio público de ejecución de código. Los límites del adaptador no alteran los tipos, las operaciones ni las estructuras de control del lenguaje.

## Compilar y arrancar

En Windows, desde la raíz, con JDK 21 y Node instalados:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/start-backend.ps1
```

Si Maven no está instalado, el script descarga Maven 3.9.9 de Maven Central, comprueba su SHA512 y lo guarda en `.tools/` (excluido de Git). Después compila el JAR con sus dependencias y arranca la API.

Con Maven ya disponible, en cualquier sistema:

```text
mvn package
java -jar target/melodix-1.0-SNAPSHOT.jar
```

El script admite `-BuildOnly` para compilar sin iniciar el servidor y `-Port 8081` para cambiar su puerto. Si lo cambias, actualiza también el destino del proxy en `frontend/vite.config.js`. El JAR admite el puerto como primer argumento.
