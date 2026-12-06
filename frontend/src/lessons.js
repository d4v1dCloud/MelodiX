export const glossary = [
  [
    "partitura",
    "Un programa con nombre que contiene instrucciones. No necesitas saber música."
  ],
  [
    ">> y <<",
    "Abren y cierran un bloque: agrupan instrucciones. No significan mayor o menor aquí."
  ],
  [
    ".",
    "Termina una instrucción. No se añade después del cierre final de una partitura."
  ],
  [
    "->",
    "Guarda el valor de la izquierda en la variable de la derecha. Léelo «guardar en»."
  ],
  [
    ":",
    "Indica el tipo al crear una variable. Se omite cuando solo actualizas su valor."
  ],
  [
    "sonar / escuchar",
    "Mostrar un valor / pedir un valor por consola. sonar no reproduce audio."
  ],
  [
    ",",
    "Separa los operandos y el comienzo de los operadores en una operación."
  ],
  [
    "[ ] y |",
    "En una melodía, los corchetes agrupan las notas y | las separa."
  ],
  [
    "[a;b]",
    "En una decisión, ; separa los dos valores que se comparan."
  ],
  [
    "eco",
    "Repite un bloque la cantidad de veces indicada entre corchetes."
  ],
  [
    "~",
    "Inicia un comentario de línea. ~| y |~ delimitan uno de varias líneas."
  ],
  [
    "variable",
    "Un nombre que permite guardar un valor y consultarlo después."
  ],
  [
    "tipo",
    "La clase de dato que acepta una variable: compas, nota, ritmo o melodia."
  ],
  [
    "operando",
    "Un valor con el que se calcula; en 5,2,+ los operandos son 5 y 2."
  ],
  [
    "postfijo",
    "Forma de escribir una operación con sus operadores al final."
  ],
  [
    "MIDI",
    "Número que representa la altura de una nota al calcular; Do4 corresponde a 60."
  ]
];

export const lessons = [
  {
    "id": "introduccion",
    "group": "1. Empieza",
    "category": "Tu primer programa",
    "title": "Escribe, ejecuta y mira la salida",
    "intro": "Copia este programa y pulsa Probar código. sonar muestra texto; no reproduce audio.",
    "code": "inicio partitura >>\n  ~ Una instrucción por línea\n  Do4 sonar .\n  7 sonar .\n<<",
    "output": "Do4\n7.0",
    "explanation": "7 aparece como 7.0 porque los números se representan con decimales.",
    "steps": [
      {
        "fragment": "inicio partitura >>\n  ...\n<<",
        "text": "inicio es el nombre. >> abre el programa y << lo cierra, sin punto final."
      },
      {
        "fragment": "Do4 sonar .",
        "text": "Primero el valor, después sonar y un punto para terminar."
      },
      {
        "fragment": "~ Una instrucción por línea",
        "text": "~ deja un comentario que no se ejecuta. Los nombres empiezan con minúscula: inicio, miPrograma, tono_2."
      }
    ],
    "pitfall": "Do4 sonar . es válido. sonar Do4 . invierte el orden. No olvides el punto.",
    "practice": "Agrega Re4 sonar . antes del cierre <<.",
    "solution": "Re4 sonar .\n\nLa salida será:\nDo4\n7.0\nRe4",
    "question": "¿Qué contiene una partitura?",
    "options": [
      "Una lista de instrucciones",
      "Un archivo de audio obligatorio",
      "Solo comentarios"
    ],
    "answer": 0,
    "feedback": "Una partitura organiza instrucciones. La temática musical es el vocabulario del lenguaje."
  },
  {
    "id": "tipos",
    "group": "1. Empieza",
    "category": "Guardar y cambiar datos",
    "title": "Un valor → un nombre → un tipo",
    "intro": "-> se lee «guardar en». Usa : tipo solo al crear la variable.",
    "code": "datos partitura >>\n  Do4 -> tono : nota .\n  Re4 -> tono .\n  tono sonar .\n  3 -> vueltas : compas .\n  vueltas sonar .\n  negra -> pulso : ritmo .\n  pulso sonar .\n  [Do4|Mi4] -> frase : melodia .\n  frase sonar .\n<<",
    "output": "Re4\n3.0\nnegra\n[Do4|Mi4]",
    "explanation": "Se muestra el valor actual de cada variable, en orden.",
    "steps": [
      {
        "fragment": "Do4 -> tono : nota .\nRe4 -> tono .\ntono sonar .",
        "text": "Crea tono, cambia su valor y muestra Re4. No repitas : nota al actualizar."
      },
      {
        "fragment": "3 -> vueltas : compas .",
        "text": "compas guarda números: 3, 2.5… No exige un compás musical."
      },
      {
        "fragment": "Do#4 -> sostenido : nota .\nSib3 -> bemol : nota .",
        "text": "nota acepta Do, Re, Mi, Fa, Sol, La o Si + octava de 0 a 8. # sube y b baja un semitono. También acepta Silencio."
      },
      {
        "fragment": "negra -> pulso : ritmo .",
        "text": "ritmo acepta redonda, blanca, negra, corchea o semicorchea."
      },
      {
        "fragment": "[Do4|Mi4] -> frase : melodia .",
        "text": "melodia guarda notas entre corchetes, separadas con |. Puede incluir Silencio."
      }
    ],
    "pitfall": "7 -> tono . falla: tono es nota. El tipo no cambia al actualizar el valor.",
    "practice": "Cambia tono a Mi4 y agrega Sol4 a la melodía.",
    "solution": "Mi4 -> tono .\n[Do4|Mi4|Sol4] -> frase .",
    "question": "tono ya existe como nota. ¿Cómo lo cambias?",
    "options": [
      "Mi4 -> tono .",
      "Mi4 -> tono : nota .",
      "7 -> tono ."
    ],
    "answer": 0,
    "feedback": "Omite : nota al actualizar y conserva un valor del mismo tipo."
  },
  {
    "id": "expresiones",
    "group": "1. Empieza",
    "category": "Calcular",
    "title": "Los valores primero; el operador al final",
    "intro": "5,2,+ equivale a 5 + 2. Separa los valores con comas y termina con el operador.",
    "code": "calculos partitura >>\n  5,2,+ sonar .\n  5,2,- sonar .\n  5,2,* sonar .\n  5,2,/ sonar .\n  2,3,4,*+ sonar .\n  Do4,2,+ -> altura : compas .\n  altura sonar .\n<<",
    "output": "7.0\n3.0\n10.0\n2.5\n14.0\n62.0",
    "explanation": "Cada línea de salida corresponde a un sonar del programa.",
    "steps": [
      {
        "fragment": "5,2,+  ~ 5 + 2 = 7\n5,2,-  ~ 5 - 2 = 3\n5,2,*  ~ 5 × 2 = 10\n5,2,/  ~ 5 ÷ 2 = 2.5",
        "text": "Con dos valores, el primero va a la izquierda de la operación."
      },
      {
        "fragment": "2,3,4,*+\n~ 3 × 4 = 12\n~ 2 + 12 = 14",
        "text": "Cada operador toma los dos últimos valores disponibles. Los operadores van juntos: *+, sin otra coma."
      },
      {
        "fragment": "10,(3,1,-),/ sonar .\n0,1,- sonar .",
        "text": "Los paréntesis agrupan: 10 ÷ (3 − 1) = 5. Para un negativo escribe 0,1,-; no -1."
      },
      {
        "fragment": "Do4,2,+ -> altura : compas .",
        "text": "Do4 vale 60 en MIDI; al sumar 2 obtienes el número 62, no la nota Re4. Guárdalo en compas."
      }
    ],
    "pitfall": "No uses 5+2 ni 5,+,2. Una operación con notas también produce un número.",
    "practice": "Cambia la suma inicial para calcular 8 menos 3.",
    "solution": "8,3,- sonar .\n~ Salida: 5.0",
    "question": "¿Qué significa 8,2,/?",
    "options": [
      "2 dividido entre 8",
      "8 dividido entre 2",
      "8 más 2"
    ],
    "answer": 1,
    "feedback": "El primer operando va a la izquierda de la operación: 8 / 2 = 4."
  },
  {
    "id": "entrada-salida",
    "group": "2. Controla",
    "category": "Leer una entrada",
    "title": "escuchar recibe; sonar muestra",
    "intro": "Declara la variable, lee una entrada y muestra su nuevo valor.",
    "code": "conversacion partitura >>\n  Do4 -> tono : nota .\n  tono escuchar .\n  tono sonar .\n<<",
    "input": "Re4",
    "output": "Re4",
    "explanation": "El resultado depende del valor escrito en las entradas.",
    "steps": [
      {
        "fragment": "Do4 -> tono : nota .",
        "text": "Crea la variable que recibirá el dato."
      },
      {
        "fragment": "tono escuchar .",
        "text": "Lee el siguiente valor de Entradas del programa."
      },
      {
        "fragment": "Re4",
        "text": "Escribe solo Re4 en las entradas: sin comillas, instrucciones ni punto."
      },
      {
        "fragment": "tono sonar .",
        "text": "Muestra Re4, que reemplazó al valor inicial Do4."
      }
    ],
    "pitfall": "p y 60 no son notas válidas. Para varios escuchar, escribe una entrada por línea.",
    "practice": "En el editor, cambia la entrada Re4 por Mi4 y ejecuta.",
    "solution": "Entrada: Mi4\nSalida: Mi4",
    "question": "Cuando escuchar pide una nota, ¿qué debes escribir en la consola?",
    "options": [
      "Re4 -> tono .",
      "Re4",
      "\"Re4\""
    ],
    "answer": 1,
    "feedback": "La entrada es solo el valor Re4; las instrucciones se quedan en el archivo .mix."
  },
  {
    "id": "decisiones",
    "group": "2. Controla",
    "category": "Elegir una ruta",
    "title": "Menor: verso · igual: puente · mayor: estribillo",
    "intro": "[2;3] compara dos valores y ejecuta una sola de las tres rutas.",
    "code": "elegir partitura >>\n  [2;3] >>\n    >>\n      Do4 sonar .\n    << verso\n    >>\n      Re4 sonar .\n    << puente\n    >>\n      Mi4 sonar .\n    << estribillo\n  << acorde .\n<<",
    "output": "Do4",
    "explanation": "2 < 3: solo se ejecuta verso.",
    "steps": [
      {
        "fragment": "[2;3] >>",
        "text": "2 es menor que 3: se elige verso."
      },
      {
        "fragment": ">> Do4 sonar . << verso",
        "text": "Menor → muestra Do4."
      },
      {
        "fragment": ">> Re4 sonar . << puente",
        "text": "Igual → mostraría Re4."
      },
      {
        "fragment": ">> Mi4 sonar . << estribillo\n<< acorde .",
        "text": "Mayor → mostraría Mi4. << acorde . cierra la decisión completa."
      }
    ],
    "pitfall": "Escribe siempre las tres rutas en ese orden. El último << del archivo cierra la partitura.",
    "practice": "Prueba [3;3] y luego [4;3] en el editor.",
    "solution": "[3;3] → puente → Re4\n[4;3] → estribillo → Mi4",
    "question": "¿Qué camino elige [5;2]?",
    "options": [
      "verso",
      "puente",
      "estribillo"
    ],
    "answer": 2,
    "feedback": "5 es mayor que 2, así que se ejecuta estribillo."
  },
  {
    "id": "repeticiones",
    "group": "2. Controla",
    "category": "Repetir instrucciones",
    "title": "Un bloque, varias vueltas",
    "intro": "El bloque va primero. La cantidad de repeticiones se escribe después: << [cantidad] eco .",
    "code": "repetir partitura >>\n  3 -> vueltas : compas .\n  >>\n    Do4 sonar .\n  << [vueltas] eco .\n  Re4 sonar .\n<<",
    "output": "Do4\nDo4\nDo4\nRe4",
    "explanation": "Tres vueltas de Do4 y una salida final Re4.",
    "steps": [
      {
        "fragment": "3 -> vueltas : compas .",
        "text": "Guarda la cantidad antes del ciclo."
      },
      {
        "fragment": ">>\n  Do4 sonar .\n<< [vueltas] eco .",
        "text": "Repite solo este bloque tres veces."
      },
      {
        "fragment": "Re4 sonar .",
        "text": "Está fuera del eco: se muestra una sola vez."
      }
    ],
    "pitfall": "Usa un entero positivo. Declara variables antes del eco; dentro actualízalas para no volver a declararlas.",
    "practice": "Cambia 3 por 2. Predice la salida antes de ejecutar.",
    "solution": "Do4\nDo4\nRe4",
    "question": "¿Qué instrucción se repite en el ejemplo?",
    "options": [
      "Solo Do4 sonar .",
      "También Re4 sonar .",
      "La declaración de vueltas"
    ],
    "answer": 0,
    "feedback": "El eco repite únicamente el bloque entre su >> y su <<."
  },
  {
    "id": "errores",
    "group": "3. Practica",
    "category": "Corregir errores",
    "title": "Compara el fallo con su corrección",
    "intro": "La consola indica el tipo y la línea. Una instrucción inválida se descarta y se revisan las siguientes.",
    "code": "corregido partitura >>\n  10,2,/ -> resultado : compas .\n  resultado sonar .\n<<",
    "output": "5.0",
    "explanation": "El programa ejecutable usa divisor 2 y termina sin errores.",
    "steps": [
      {
        "fragment": "Do4 sonar     ~ falta el punto\nDo4 sonar .   ~ corregido",
        "text": "Sintaxis: revisa puntos, cierres y orden. Un carácter desconocido, como @, es un error léxico."
      },
      {
        "fragment": "7 -> tono : nota .  ~ incompatible\nDo4 -> tono : nota .",
        "text": "Semántico: el valor debe coincidir con el tipo. También falla usar un nombre sin declararlo o declararlo dos veces."
      },
      {
        "fragment": "10,0,/ sonar .  ~ división por cero\n10,2,/ sonar .  ~ salida: 5.0",
        "text": "Matemático: no se permite dividir entre cero ni producir números fuera de rango."
      },
      {
        "fragment": ">> Do4 sonar . << [0] eco .\n>> Do4 sonar . << [2] eco .",
        "text": "Lógico: el eco requiere un entero positivo. El segundo ejemplo muestra Do4 dos veces."
      }
    ],
    "pitfall": "Con errores léxicos o sintácticos no se ejecuta el programa. Un eco con errores no repite las vueltas restantes. Las ramas no elegidas no se revisan.",
    "practice": "En el editor, cambia 10,2,/ por 10,0,/ y ejecuta. Luego corrígelo.",
    "solution": "10,2,/ -> resultado : compas .\nresultado sonar .\n~ Salida: 5.0",
    "question": "¿Qué tipo de problema es guardar 7 en una variable nota?",
    "options": [
      "Semántico: tipos incompatibles",
      "Matemático: división entre cero",
      "No hay problema"
    ],
    "answer": 0,
    "feedback": "7 es un número. Una variable nota requiere un valor como Do4; la estructura puede ser correcta y el tipo incompatible."
  },
  {
    "id": "proyecto",
    "group": "3. Practica",
    "category": "Reto final",
    "title": "Combina lo que aprendiste",
    "intro": "Guarda una melodía y repítela si vueltas es menor que 4. Ya conoces todos los símbolos.",
    "code": "miComposicion partitura >>\n  [Do4|Mi4|Sol4] -> frase : melodia .\n  2 -> vueltas : compas .\n  [vueltas;4] >>\n    >>\n      >>\n        frase sonar .\n      << [vueltas] eco .\n    << verso\n    >>\n      Re4 sonar .\n    << puente\n    >>\n      Silencio sonar .\n    << estribillo\n  << acorde .\n<<",
    "output": "[Do4|Mi4|Sol4]\n[Do4|Mi4|Sol4]",
    "explanation": "Dos vueltas de la misma melodía; las otras rutas no se ejecutan.",
    "steps": [
      {
        "fragment": "[Do4|Mi4|Sol4] -> frase : melodia .\n2 -> vueltas : compas .",
        "text": "Prepara los dos datos."
      },
      {
        "fragment": "[vueltas;4] >>",
        "text": "2 < 4: entra a verso."
      },
      {
        "fragment": ">>\n  frase sonar .\n<< [vueltas] eco .",
        "text": "El eco dentro de verso muestra la melodía dos veces."
      }
    ],
    "pitfall": "Sigue la sangría: cada << cierra su propio bloque.",
    "practice": "Cambia vueltas a 4 y después a 5. Ejecuta ambos casos.",
    "solution": "vueltas = 4 → puente → Re4\nvueltas = 5 → estribillo → Silencio",
    "question": "Con vueltas igual a 2, ¿cuántas veces se muestra frase?",
    "options": [
      "Una",
      "Dos",
      "Cuatro"
    ],
    "answer": 1,
    "feedback": "Se entra a verso y su eco usa la cantidad 2. Ninguna otra ruta agrega salidas."
  }
];
