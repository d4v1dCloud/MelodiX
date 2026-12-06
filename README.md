<p align="center"><img src="docs/banner.svg" alt="MelodiX — Tu código tiene ritmo" width="100%" /></p>

<p align="center"><strong>Un lenguaje para aprender. Una idea para componer.</strong><br />Lenguaje educativo inspirado en la música, con intérprete Java y plataforma web en React.</p>

<p align="center">
<img alt="Java 21" src="https://img.shields.io/badge/Java-21-69521d" />
<img alt="ANTLR 4.9.2" src="https://img.shields.io/badge/ANTLR-4.9.2-69521d" />
<img alt="React 19" src="https://img.shields.io/badge/React-19-69521d" />
<img alt="Vite 7" src="https://img.shields.io/badge/Vite-7-69521d" />
<a href="https://github.com/d4v1dCloud/MelodiX/actions/workflows/frontend.yml"><img alt="Compilación del frontend" src="https://github.com/d4v1dCloud/MelodiX/actions/workflows/frontend.yml/badge.svg" /></a>
</p>

## Acerca de MelodiX

MelodiX permite explorar variables, operaciones, decisiones y repeticiones con un vocabulario musical. Los programas se organizan en **partituras**, utilizan datos de tipo **nota**, **ritmo**, **melodia** y **compas**, y se guardan con extensión **`.mix`**.

El intérprete original utiliza Java, ANTLR4 y el patrón Visitor. React presenta el lenguaje y ofrece un tutorial interactivo. Actualmente `sonar` imprime texto en consola; no reproduce audio.

Proyecto académico de **Lenguajes y Autómatas II**.

## Estado del proyecto

| Componente | Estado | Funcionalidad |
| --- | --- | --- |
| Intérprete Java | Implementado | Análisis, ejecución y excepciones por categoría |
| Módulo 1 · Página principal | Implementado | Identidad visual, características, ejemplo y diseño adaptable |
| Módulo 2 · Tutorial | Implementado | 8 lecciones con código, salida visible y retos cortos |
| Módulo 3 · Editor y API | Implementado | Ejecución Java por HTTP, consola, entradas, importación y exportación .mix |

**La ejecución es real.** React envía el programa a una API Java local; ANTLR y el Visitor originales lo ejecutan en un proceso independiente. «Probar código» del tutorial carga el programa y sus entradas en el editor.

## Inicio rápido

### Iniciar React y Java juntos (recomendado)

Desde la raíz del proyecto, donde están `pom.xml` y el nuevo `package.json`, ejecuta:

```powershell
npm run dev
```

Este comando instala las dependencias del frontend si faltan o no coinciden con el lockfile, compila Java, inicia la API y espera a que esté disponible antes de arrancar React. En Windows utiliza el script existente para preparar Maven cuando hace falta. Requiere Node.js 24 y JDK 21; fuera de Windows requiere además Maven instalado.

Abre **http://127.0.0.1:5173/**. Un solo **Ctrl + C** detiene los dos servidores. Si ya tenías alguno abierto en otra terminal, detenlo primero: el comando avisa si los puertos 5173 u 8080 están ocupados y no cierra procesos ajenos.

Se verificaron el arranque conjunto, la respuesta de salud de Java y del proxy Vite, una ejecución real con salida Do4 y la liberación de ambos puertos al detenerlo.

### Plataforma web

Requiere **Node.js 24** y npm. El repositorio es privado: necesitas acceso para clonarlo.

```powershell
git clone https://github.com/d4v1dCloud/MelodiX.git
cd MelodiX/frontend
npm ci
npm run dev
```

Abre la dirección que muestra Vite, normalmente **http://127.0.0.1:5173**. El tutorial está en **http://127.0.0.1:5173/#tutorial**.

Para crear y revisar una compilación de producción, desde `frontend/`:

```powershell
npm run build
npm run preview
```

La compilación se genera en `frontend/dist/`. Los módulos 1 y 2 funcionan sin iniciar Java. Las tipografías de Google Fonts son opcionales; sin conexión se utilizan fuentes del sistema.

### Intérprete local

Requiere **JDK 21** y **Maven**. Desde la raíz:

```powershell
mvn compile
```

Ejecuta `melodix.Main` desde tu IDE. Por defecto lee `src/test/resources/test.mix`. Puedes pasar un nombre de archivo de esa carpeta y `--sin-arbol` para omitir la ventana del árbol sintáctico.

`test.mix` contiene errores intencionales. El intérprete descarta cada instrucción inválida y continúa para reunir los diagnósticos de las instrucciones ejecutadas. Un eco con errores revisa su bloque una vez y no repite las vueltas restantes. Para probar un ejemplo del tutorial, descárgalo, cópialo a `src/test/resources/` y pasa su nombre a `Main`.

## Módulo 3: editor y ejecución

Abre **http://127.0.0.1:5173/#editor**. El editor utiliza CodeMirror 6 con resaltado de sintaxis de MelodiX: palabras clave amarillas, tipos turquesa, notas amarillas, ritmos rosas, números morados y comentarios atenuados (incluidos bloques de varias líneas). Incluye números de línea, deshacer/rehacer, coincidencia de paréntesis/corchetes y ejecución con Ctrl + Enter. Los colores son una ayuda visual; ANTLR Java sigue validando y ejecutando el programa.

Permite cargar cualquiera de los 8 ejemplos del tutorial, importar archivos `.mix`, exportarlos sin perder su contenido y limpiar el editor o la consola por separado. Antes de reemplazar código existente solicita confirmación.

### Alternativa: iniciar cada servidor por separado en Windows

Desde la raíz del proyecto, abre una terminal para Java:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/start-backend.ps1
```

El script utiliza Maven instalado o descarga una copia local verificada en `.tools/`. Requiere JDK 21. Compila el JAR y mantiene la API en **http://127.0.0.1:8080**. Con Maven disponible también puedes ejecutar `mvn package` y después `java -jar target/melodix-1.0-SNAPSHOT.jar`.

En otra terminal inicia React:

```powershell
cd frontend
npm ci
npm run dev
```

Vite redirige `/api` al backend Java. El indicador del editor comprueba la conexión; si falta el backend muestra cómo iniciarlo. `npm run preview` también utiliza el proxy local. No cierres la terminal de Java mientras utilizas la ejecución web.

### Ejecutar y usar escuchar

1. Escribe o carga un programa en el editor.
2. Si utiliza `escuchar`, llena **Entradas del programa**, un valor por línea y en el mismo orden que las instrucciones. Para una nota escribe `Re4`, sin comillas ni punto.
3. Pulsa **Ejecutar programa** o `Ctrl + Enter`.
4. Consulta las salidas de `sonar` en la consola. Puedes abrir el registro completo del intérprete.
5. Si aparece un error, el botón de su línea permite localizarlo en el código. Corrígelo y vuelve a ejecutar.

La entrada se prepara antes de ejecutar: no se reejecuta el programa para pedir datos y no se simulan resultados. Si falta una entrada o su tipo es incompatible, se devuelve el error del intérprete original.

El código y las entradas se guardan como borrador en este navegador, cuando el almacenamiento está disponible. La exportación `.mix` conserva el código; las entradas de consola no forman parte del archivo. Si editas después de ejecutar, la consola señala que su resultado corresponde a una versión anterior.

Los procesos tienen límites de 3 segundos y 64 KiB de salida. Los errores se reúnen por instrucción; los límites detienen el proceso. El servidor sigue disponible. Consulta el [contrato de la API y las adaptaciones técnicas](docs/API.md) para conocer el transporte, la clasificación de errores y los demás límites.

## Una primera partitura

```text
inicio partitura >>
  [Do4|Mi4|Sol4] -> frase : melodia .
  3 -> vueltas : compas .

  >>
    frase sonar .
  << [vueltas] eco .
<<
```

Declara una melodía y la muestra tres veces en consola. Cada instrucción termina con `.`; `>>` y `<<` delimitan los bloques.

## Tutorial interactivo

El recorrido comienza desde cero y reúne los temas en **8 lecciones**. No presupone conocimientos de Java, programación o música:

| Etapa | Lecciones |
| --- | --- |
| Empieza | Primer programa; guardar y cambiar datos; calcular |
| Controla | Leer una entrada; elegir una ruta; repetir instrucciones |
| Practica | Corregir errores; reto final |

Cada lección comienza con un programa completo y su salida esperada visible. Debajo, fragmentos de código resaltado explican cada paso con una frase. Un reto pide cambiar algo pequeño y permite abrir el ejemplo en el editor; la solución permanece oculta hasta solicitarla.

Un glosario consultable explica los símbolos y términos sin salir de la lección. Cada tema incorpora un error común, una práctica pequeña con solución desplegable y una pregunta con retroalimentación. Los ejemplos se pueden copiar, descargar como `.mix` o cargar directamente en el editor web.

Las salidas esperadas se identifican como referencias. La lección de errores diferencia léxico, sintaxis, significado, lógica y aritmética, y separa un fragmento incorrecto del programa corregido que sí se puede probar.

El avance de esta edición se guarda por separado de las ediciones anteriores, porque sus contenidos y preguntas cambiaron. No se requiere cuenta ni completar temas para consultar otros. En pantallas pequeñas, el índice se puede desplegar.

## Arquitectura

```text
MelodiX/
├── frontend/
│   ├── src/
│   │   ├── main.jsx        # Inicio de React
│   │   ├── App.jsx         # Página principal y navegación
│   │   ├── Editor.jsx      # Archivos, entradas y consola HTTP
│   │   ├── CodeEditor.jsx  # Edición con CodeMirror
│   │   ├── melodix-language.js # Resaltado visual basado en MelodiX.g4
│   │   ├── Tutorial.jsx    # Lecciones, ejercicios y avance
│   │   ├── lessons.js      # Contenido y ejemplos
│   │   ├── styles.css      # Identidad visual
│   │   └── tutorial.css    # Diseño del módulo 2
│   └── public/             # Recursos estáticos
├── src/main/antlr4/        # Gramática original
├── src/main/java/melodix/   # Intérprete, Visitor y excepciones
│   └── web/                # API y adaptador de ejecución aislada
├── scripts/                # Inicio y compilación del backend
├── src/test/               # Ejemplos y pruebas
├── docs/                   # Recursos del repositorio
└── pom.xml                 # Compilación Java
```

Frontend: React 19, Vite 7, CodeMirror 6 y Lucide React. Intérprete: Java 21 y ANTLR 4.9.2. **Los tres módulos conservan la gramática y la lógica original.** La integración agrega un adaptador HTTP y un proceso por ejecución; no modifica Main, el Visitor ni sus excepciones.

### Conexión entre tutorial y editor

«Probar código» guarda un objeto con `id`, `title`, `code` e `input` en `sessionStorage`, bajo `melodix.editor-draft`, y navega a `#editor`. El editor recupera el borrador y lo consume al abrirse. El borrador pertenece a esa pestaña y tiene prioridad sobre el código guardado anteriormente.

El avance se guarda en `localStorage` bajo `melodix.tutorial-progress-v2`. Si el navegador bloquea el almacenamiento, el estado se conserva durante la visita actual.

El editor guarda su espacio de trabajo en localStorage bajo `melodix.editor-workspace`. La API utiliza Gson para JSON y el servidor HTTP del JDK; el JAR generado incluye sus dependencias.

## Verificación

| Comprobación | Resultado observado |
| --- | --- |
| Compilación React con `npm run build` | Correcta |
| Servidor local | HTTP 200 |
| Página principal | Revisión en Chrome con ventana amplia y reducida |
| Copia de código | Confirmación de copia al portapapeles |
| Ejercicio del tutorial | Respuesta correcta y avance guardado en la edición inicial |
| Preparación para el editor | Código transferido y recuperado de la pestaña |
| Los 8 ejemplos del tutorial compacto | Ejecutados con lexer, parser y Visitor Java; salidas coincidentes |
| Ejemplo con `escuchar` | Ejecutado con entrada `Re4` |
| Lectura guiada | Paso seleccionado cambia fragmento y explicación en Chrome |
| Error ilustrativo | División entre cero: excepción y línea 2 verificadas con Java |

### Pruebas reproducibles del módulo 3

Con el backend Java y Vite en ejecución, desde `frontend/`:

```powershell
npm run test:api
npm test
npm run build
```

`test:api` incluye los 8 ejemplos con la API real, todas las categorías de error, diagnósticos múltiples, entradas válidas e inválidas, ejecuciones simultáneas, límites de tiempo/salida y recuperación del servidor. También verifica el proxy de Vite y los nombres exportados.

`npm test` ejecuta 8 pruebas de integración del editor y 5 de resaltado en jsdom con peticiones a Java real: código inicial, consola, corrección de errores, localización de líneas, entrada de escuchar, importación/exportación UTF-8, selección de ejemplos, limpieza, persistencia y transferencia desde el tutorial. Se adaptan solamente las funciones de archivo y diálogo que jsdom no implementa; los resultados del intérprete no se simulan.

La compilación web, el empaquetado Maven, las 39 comprobaciones de API y las 12 del frontend pasaron localmente. Las pruebas de resaltado cubren comentarios de línea y bloque, notas alteradas, números decimales, identificadores y cambios al editar. CodeMirror real se utiliza también en las pruebas de integración del editor. La revisión visual posterior en Chrome comprobó el editor en ventanas amplia y reducida, la salida del ejemplo inicial, la división entre cero con salto a la línea 2 y escuchar con entrada Re4. Se amplió el campo de nombre de archivo en pantallas pequeñas. También se comprobó visualmente el resaltado de CodeMirror en ventanas amplia y reducida y la ejecución con Ctrl + Enter.

GitHub Actions compila el frontend y tiene un trabajo adicional para construir Java, iniciar ambos servidores y ejecutar estas pruebas de integración en pushes y pull requests.

## Colaboración

Consulta la [guía de contribución](CONTRIBUTING.md). Registra tareas en [Issues](https://github.com/d4v1dCloud/MelodiX/issues) y propone cambios mediante pull requests.
