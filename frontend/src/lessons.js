export const lessons = [
  {
    id: 'introduccion', title: 'Tu primera partitura', category: 'Introducción y sintaxis',
    intro: 'Un programa de MelodiX es una partitura: un nombre, la palabra partitura y un bloque de instrucciones. Los archivos usan la extensión .mix.',
    points: ['Abre el bloque con >> y ciérralo con <<. Cada instrucción termina con un punto.', 'Los nombres de variables comienzan con una letra minúscula; después admiten letras, números y guion bajo.', 'Escribe comentarios de línea con ~ y comentarios de bloque entre ~| y |~. Las palabras reservadas y las notas distinguen mayúsculas.'],
    code: `~ Mi primera partitura
inicio partitura >>
  Do4 sonar .
<<`,
    output: 'Do4', explanation: 'sonar muestra el valor en la consola; actualmente no reproduce audio.',
    question: '¿Qué símbolo termina una instrucción?', options: [';', '.', ','], answer: 1,
    feedback: 'El punto termina la instrucción. El cierre << termina el bloque, sin un punto adicional en una partitura.'
  },
  {
    id: 'tipos', title: 'Ponle nombre a tus ideas', category: 'Tipos y variables',
    intro: 'Declara una variable escribiendo primero su valor, después la flecha, el nombre y su tipo: valor -> nombre : tipo .',
    points: ['nota acepta Do, Re, Mi, Fa, Sol, La o Si, una alteración opcional (# o b) y una octava de 0 a 8. También acepta Silencio.', 'ritmo acepta redonda, blanca, negra, corchea o semicorchea. melodia es una secuencia no vacía de notas entre corchetes y separadas con |.', 'compas almacena números, incluidos decimales. Cada nombre solo puede declararse una vez por ejecución del archivo, incluso entre partituras.'],
    code: `datos partitura >>
  Do#4 -> tono : nota .
  negra -> pulso : ritmo .
  [Do4|Mi4|Sol4] -> frase : melodia .
  3 -> vueltas : compas .
  tono sonar .
  pulso sonar .
  frase sonar .
  vueltas sonar .
<<`,
    output: 'Do#4\nnegra\n[Do4|Mi4|Sol4]\n3.0', explanation: 'Los números se representan como double en el intérprete. Una nota individual se conserva como texto.',
    question: '¿Qué declaración es válida?', options: ['60 -> tono : nota .', 'Do4 -> tono : nota .', 'negra -> tono : nota .'], answer: 1,
    feedback: 'nota requiere un nombre de nota válido. El número MIDI 60 no se transforma automáticamente en Do4.'
  },
  {
    id: 'asignaciones', title: 'Cambia el valor, conserva el tipo', category: 'Asignaciones y operadores',
    intro: 'Para actualizar una variable existente omite : tipo. Una asignación conserva el tipo con el que declaraste la variable.',
    points: ['La variable destino debe existir antes de asignarle otro valor.', 'Los operadores aritméticos disponibles son +, -, * y /. La operación produce un número.', 'No puedes guardar el resultado numérico de una operación en una variable de tipo nota, ritmo o melodia.'],
    code: `cambios partitura >>
  2 -> vueltas : compas .
  vueltas,1,+ -> vueltas .
  vueltas sonar .
  Do4 -> tono : nota .
  Re4 -> tono .
  tono sonar .
<<`,
    output: '3.0\nRe4', explanation: 'La primera flecha declara vueltas; la segunda actualiza su valor. Re4 también puede reemplazar una nota.',
    question: '¿Cómo actualizas una variable vueltas que ya existe?', options: ['3 -> vueltas .', '3 -> vueltas : compas .', 'vueltas -> 3 .'], answer: 0,
    feedback: 'Una asignación usa valor -> nombre . Repetir : compas intentaría declarar otra vez el mismo nombre.'
  },
  {
    id: 'expresiones', title: 'Calcula en orden postfijo', category: 'Expresiones aritméticas y comparaciones',
    intro: 'MelodiX coloca los operandos al principio y los operadores al final. Para n operandos necesitas n − 1 operadores, escritos juntos.',
    points: ['En 5,7,8,+- primero se calcula 7 + 8 y después 5 − 15. Puedes agrupar expresiones con paréntesis.', 'En operaciones y comparaciones, las notas se convierten a MIDI: Do4 vale 60 y Re4 vale 62. Silencio se convierte en 0.', 'Los ritmos y las melodías no son operandos numéricos. No hay valores booleanos ni operadores &&, || o !; las decisiones comparan dos expresiones numéricas.', 'Los literales no llevan signo negativo: usa una resta como 0,1,-. La división entre cero y los resultados no finitos detienen el programa.'],
    code: `calculos partitura >>
  5,7,8,+- sonar .
  10,(3,1,-),/ sonar .
  Do4,2,+ sonar .
  0,1,- sonar .
<<`,
    output: '-10.0\n5.0\n62.0\n-1.0', explanation: '62.0 es un resultado numérico, no una nota Re4 almacenada como texto.',
    question: '¿Cuál es el resultado de 5,7,8,+-?', options: ['4', '-10', '20'], answer: 1,
    feedback: 'La pila toma 7 y 8 para sumar; después resta ese resultado a 5: 5 − (7 + 8) = −10.'
  },
  {
    id: 'decisiones', title: 'Elige el siguiente verso', category: 'Estructuras de decisión',
    intro: 'Una decisión compara [izquierdo;derecho] y contiene tres rutas obligatorias. Solo se ejecuta la que corresponde a la comparación.',
    points: ['verso se ejecuta si el izquierdo es menor que el derecho.', 'puente se ejecuta si ambos valores son iguales; estribillo si el izquierdo es mayor.', 'Cada ruta es un bloque >> ... << seguido por su nombre. La decisión completa termina con << acorde .'],
    code: `rutas partitura >>
  [Do4;Re4] >>
    >>
      Do4 sonar .
    << verso
    >>
      Re4 sonar .
    << puente
    >>
      Mi4 sonar .
    << estribillo
  << acorde .
<<`,
    output: 'Do4', explanation: 'Do4 vale 60 y Re4 vale 62. Como 60 < 62, se ejecuta únicamente verso.',
    question: '¿Qué ruta ejecutaría [Re4;Re4]?', options: ['verso', 'puente', 'estribillo'], answer: 1,
    feedback: 'Cuando ambas expresiones tienen el mismo valor numérico se ejecuta puente.'
  },
  {
    id: 'repeticiones', title: 'Haz que tu idea tenga eco', category: 'Estructuras de repetición',
    intro: 'eco repite un bloque. Primero escribes el bloque y después la cantidad entre corchetes: >> instrucciones << [cantidad] eco .',
    points: ['La cantidad debe ser un entero mayor que cero y no superar 2147483647. Usa cantidades pequeñas al practicar.', 'Puedes usar una variable o expresión para calcular la cantidad.', 'Las variables se comparten entre bloques. Decláralas fuera del eco: declarar el mismo nombre en cada vuelta causaría un error en la segunda repetición.'],
    code: `repetir partitura >>
  3 -> vueltas : compas .
  [Do4|Mi4|Sol4] -> frase : melodia .
  >>
    frase sonar .
  << [vueltas] eco .
<<`,
    output: '[Do4|Mi4|Sol4]\n[Do4|Mi4|Sol4]\n[Do4|Mi4|Sol4]', explanation: 'La melodía se declara una sola vez y el bloque la muestra tres veces.',
    question: '¿Qué cantidad es válida para eco?', options: ['0', '1.5', '3'], answer: 2,
    feedback: 'eco requiere un entero positivo. Cero, las cantidades negativas y los decimales se rechazan.'
  },
  {
    id: 'entrada-salida', title: 'Escucha y comparte', category: 'Entrada y salida',
    intro: 'sonar muestra un valor; escuchar solicita una línea de entrada y la guarda en una variable ya declarada.',
    points: ['Escribe tono escuchar . para leer una nota y tono sonar . para mostrarla.', 'La entrada debe coincidir con el tipo del destino. Para nota escribe Do4 o Re#3, sin comillas, puntos ni espacios adicionales.', 'Si la entrada es un número, se convierte a double; en caso contrario se valida como texto. p y 60 no son entradas válidas para una nota.', 'Un error semántico, lógico o matemático muestra su causa y detiene la ejecución. El tutorial no ejecuta código en JavaScript.'],
    code: `conversacion partitura >>
  Do4 -> tono : nota .
  tono escuchar .
  tono sonar .
<<`,
    input: 'Re4', output: 'Re4', explanation: 'Este ejemplo requiere escribir Re4 cuando el intérprete pide la entrada. La línea indicada en un error corresponde a la instrucción escuchar del archivo.',
    question: 'La variable tono es nota. ¿Qué entrada acepta escuchar?', options: ['p', '60', 'Re4'], answer: 2,
    feedback: 'Re4 tiene el formato de una nota. p es texto incompatible y 60 se interpreta como un número.'
  }
];
