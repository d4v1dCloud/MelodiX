<p align="center"><img src="docs/banner.svg" alt="MelodiX — Tu código tiene ritmo" width="100%" /></p>

<p align="center"><strong>Un lenguaje para aprender. Una idea para componer.</strong><br />Lenguaje educativo inspirado en la música, con intérprete Java y plataforma web en React.</p>

<p align="center">
<img alt="Java 21" src="https://img.shields.io/badge/Java-21-214C43" />
<img alt="ANTLR 4.9.2" src="https://img.shields.io/badge/ANTLR-4.9.2-214C43" />
<img alt="React 19" src="https://img.shields.io/badge/React-19-214C43" />
<img alt="Vite 7" src="https://img.shields.io/badge/Vite-7-214C43" />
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
| Módulo 2 · Tutorial | Implementado | 18 lecciones graduales, lectura guiada, glosario y prácticas |
| Módulo 3 · Editor y API | Pendiente | Ejecución real vía HTTP, consola e importación/exportación |

**No se simula la ejecución en el navegador.** «Probar código» prepara el ejemplo para el futuro editor y muestra una vista de lectura. La ejecución web se integrará en el módulo 3.

## Inicio rápido

### Plataforma web

Requiere **Node.js 20.19+ o 22.12+** y npm. Node 24 también es compatible. El repositorio es privado: necesitas acceso para clonarlo.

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

`test.mix` contiene errores intencionales y la ejecución termina al encontrar el primero. Para probar un ejemplo del tutorial, descárgalo, cópialo a `src/test/resources/` y pasa su nombre a `Main`.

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

El recorrido comienza desde cero: no presupone conocimientos de Java, programación o música. Se divide en cuatro etapas y **18 lecciones**:

| Etapa | Lecciones |
| --- | --- |
| Empieza desde cero | Qué es un programa; abrir, cerrar y terminar; mostrar con sonar; comentarios y nombres |
| Guarda tus ideas | Primera variable; números; notas; ritmos; melodías; crear y actualizar |
| Calcula y decide | Operaciones de dos valores; pila y operaciones anidadas; notas y MIDI; decisiones |
| Combina y practica | Repeticiones; entrada por consola; lectura de errores; composición completa |

Cada lección presenta un objetivo concreto, explicaciones en lenguaje cotidiano, analogías cuando ayudan y un programa completo. La **lectura guiada** desarma el código en fragmentos con pasos seleccionables; es una explicación educativa, no un simulador de ejecución.

Un glosario consultable explica los símbolos y términos sin salir de la lección. Cada tema incorpora un error común, una práctica pequeña con solución desplegable y una pregunta con retroalimentación. Los ejemplos se pueden copiar, descargar como `.mix` o preparar para el futuro editor.

Las salidas esperadas se identifican como referencias. La lección de errores diferencia léxico, sintaxis, significado, lógica y aritmética, y separa un fragmento incorrecto del programa corregido que sí se puede probar.

El avance de esta edición se guarda por separado del tutorial original, porque sus contenidos y preguntas cambiaron. No se requiere cuenta ni completar temas para consultar otros. En pantallas pequeñas, el índice se puede desplegar; en escritorio permite recorrer las cuatro etapas.

## Arquitectura

```text
MelodiX/
├── frontend/
│   ├── src/
│   │   ├── main.jsx        # Página principal y navegación
│   │   ├── Tutorial.jsx    # Lecciones, ejercicios y avance
│   │   ├── lessons.js      # Contenido y ejemplos
│   │   ├── styles.css      # Identidad visual
│   │   └── tutorial.css    # Diseño del módulo 2
│   └── public/             # Recursos estáticos
├── src/main/antlr4/        # Gramática original
├── src/main/java/melodix/   # Intérprete, Visitor y excepciones
├── src/test/               # Ejemplos y pruebas
├── docs/                   # Recursos del repositorio
└── pom.xml                 # Compilación Java
```

Frontend: React 19, Vite 7 y Lucide React. Intérprete: Java 21 y ANTLR 4.9.2. **Los módulos 1 y 2 no modifican la gramática ni la lógica original.**

### Preparación del módulo 3

«Probar código» guarda un objeto con `id`, `title`, `code` e `input` en `sessionStorage`, bajo `melodix.editor-draft`, y navega a `#editor`. El futuro editor deberá recuperar ese borrador. El borrador pertenece a esa pestaña.

El avance se guarda en `localStorage` bajo `melodix.tutorial-progress-v2`. Si el navegador bloquea el almacenamiento, el estado se conserva durante la visita actual.

La siguiente etapa integrará una API Java para recibir código por HTTP y devolver los resultados o errores del intérprete original.

## Verificación

| Comprobación | Resultado observado |
| --- | --- |
| Compilación React con `npm run build` | Correcta |
| Servidor local | HTTP 200 |
| Página principal | Revisión en Chrome con ventana amplia y reducida |
| Copia de código | Confirmación de copia al portapapeles |
| Ejercicio del tutorial | Respuesta correcta y avance guardado en la edición inicial |
| Preparación para el editor | Código transferido y recuperado de la pestaña |
| Los 18 ejemplos del tutorial ampliado | Ejecutados con lexer, parser y Visitor Java; salidas coincidentes |
| Ejemplo con `escuchar` | Ejecutado con entrada `Re4` |
| Lectura guiada | Paso seleccionado cambia fragmento y explicación en Chrome |
| Error ilustrativo | División entre cero: excepción y línea 2 verificadas con Java |

GitHub Actions instala dependencias con `npm ci` y compila el frontend en pushes y pull requests. Esta comprobación web no sustituye las pruebas Java ni las futuras pruebas de integración con la API.

## Colaboración

Consulta la [guía de contribución](CONTRIBUTING.md). Registra tareas en [Issues](https://github.com/d4v1dCloud/MelodiX/issues) y propone cambios mediante pull requests.
