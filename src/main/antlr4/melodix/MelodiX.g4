grammar MelodiX;

// ========================================
// REGLAS SINTACTICAS
// ========================================

programa : programas* EOF ;

programas : ID PARTITURA bloque;

bloque : ABRE instruccion* CIERRA ;

instruccion : declaracion | asignacion | salida | entrada | decision | repeticion ;

// Valor primero, despues destino y tipo. (Ej. Do4 -> tonoPrincipal : nota .)
declaracion : valor FLECHA ID DOSP tipo FIN ;

// tonoPrincipal,2,+ -> tonoPrincipal .
asignacion : valor FLECHA ID FIN ;

tipo : NOTA | RITMO | MELODIA | COMPAS ;

valor : expresion | secuencia ;

// [Do4|Mi4|Sol4]
secuencia : CORI LIT_NOTA (BARRA LIT_NOTA)* CORD ;

// Operandos al inicio y operadores al final. Para n operandos se requieren n-1 operadores.
expresion : atomo | operacion ;

operacion : atomo COMA cola ;

cola : atomo COMA operador | atomo COMA cola operador ;

atomo : NUMERO | LIT_NOTA | LIT_RITMO | ID | PARI expresion PARD ;

operador : MAS | MENOS | POR | DIV ;

// Una pareja de valores y tres rutas obligatorias.
// verso: izquierdo menor que derecho | puente: izquierdo igual a derecho | estribillo: izquierdo mayor que derecho
decision : CORI expresion PYC expresion CORD ABRE bloque VERSO bloque PUENTE bloque ESTRIBILLO CIERRA ACORDE FIN ;

// El bloque precede a su cantidad de repeticiones. (Ej. >> frase sonar . << [4] eco .)
repeticion : bloque CORI expresion CORD ECO FIN ;

// frase sonar .
salida : valor SONAR FIN ;

// tonoPrincipal escuchar .
entrada : ID ESCUCHAR FIN ;

// ========================================
// REGLAS LEXICAS
// ========================================

// Palabras reservadas antes de ID.
NOTA : 'nota' ;
RITMO : 'ritmo' ;
MELODIA : 'melodia' ;
COMPAS : 'compas' ;
PARTITURA : 'partitura' ;

VERSO : 'verso' ;
PUENTE : 'puente' ;
ESTRIBILLO : 'estribillo' ;
ACORDE : 'acorde' ;
ECO : 'eco' ;

SONAR : 'sonar' ;
ESCUCHAR : 'escuchar' ;

// Delimitadores y asignacion.
ABRE : '>>' ;
CIERRA : '<<' ;
FLECHA : '->' ;

// Operadores aritmeticos.
MAS : '+' ;
MENOS : '-' ;
POR : '*' ;
DIV : '/' ;

// Separadores.
DOSP : ':' ;
FIN : '.' ;
COMA : ',' ;
PYC : ';' ;
BARRA : '|' ;

CORI : '[' ;
CORD : ']' ;
PARI : '(' ;
PARD : ')' ;

// Alturas musicales con octava de 0 a 8. Ejemplos: Do4, Re#3, Mib5, Silencio.
LIT_NOTA : ('Do' | 'Re' | 'Mi' | 'Fa' | 'Sol' | 'La' | 'Si') ('#' | 'b')? [0-8] | 'Silencio' ;

LIT_RITMO : 'redonda' | 'blanca' | 'negra' | 'corchea' | 'semicorchea' ;

// El signo negativo se expresa mediante una resta.
NUMERO : [0-9]+ ('.' [0-9]+)? ;

ID : [a-z] [a-zA-Z0-9_]* ;

// Comentario de varias lineas: ~| texto |~
COMENTARIO_BLOQUE : '~|' .*? '|~' -> skip ;

// Excluye la apertura ~| del comentario de bloque.
COMENTARIO_LINEA : '~' (~[|\r\n] ~[\r\n]*)? -> skip ;

WS : [ \t\r\n]+ -> skip ;