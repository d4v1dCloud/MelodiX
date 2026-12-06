package melodix;

import java.util.HashMap;
import java.util.Scanner;
import java.util.Stack;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;
import java.util.regex.Matcher;

public class MelodiXCustomVisitor extends MelodiXBaseVisitor<Object> {

    public final HashMap<String, Object> variables = new HashMap<>();
    private final HashMap<String, String> tipos = new HashMap<>();

    // Una instruccion invalida se descarta; las siguientes pueden aportar mas diagnosticos.
    private int cantidadErrores;

    public int getCantidadErrores() {
        return cantidadErrores;
    }

    private void validarTipo(String tipo, Object valor, int linea) {
        boolean valido = false;
        switch (tipo) {
            case "compas": valido = valor instanceof Number; break;
            case "nota": valido = valor instanceof String && esNotaMusical((String) valor); break;
            case "ritmo": valido = valor instanceof String
                    && ((String) valor).matches("redonda|blanca|negra|corchea|semicorchea"); break;
            case "melodia": valido = valor instanceof String
                    && ((String) valor).matches("\\[(?:(?:Do|Re|Mi|Fa|Sol|La|Si)[#b]?[0-8]|Silencio)(?:\\|(?:(?:Do|Re|Mi|Fa|Sol|La|Si)[#b]?[0-8]|Silencio))*\\]"); break;
        }
        if (!valido) throw new ErrorSemanticoException(linea, "Valor [" + valor + "] incompatible con [" + tipo + "].");
    }

    private final Scanner scanner = new Scanner(System.in);

    // ==========================================
    // PROGRAMA Y BLOQUES
    // ==========================================
    @Override
    public Object visitPrograma(MelodiXParser.ProgramaContext ctx) {
        System.out.println("=== INICIO DE COMPOSICIÓN MELODIX ===");
        Object result = 0;
        for (MelodiXParser.ProgramasContext progCtx : ctx.programas()) {
            result = visit(progCtx);
        }
        System.out.println("=== FIN DE COMPOSICIÓN ===");
        return result;
    }

    @Override
    public Object visitProgramas(MelodiXParser.ProgramasContext ctx) {
        String idPartitura = ctx.ID().getText();
        System.out.println("\n[Partitura] Iniciando lectura de la partitura: " + idPartitura);
        return visit(ctx.bloque());
    }

    @Override
    public Object visitBloque(MelodiXParser.BloqueContext ctx) {
        Object result = 0;
        for (MelodiXParser.InstruccionContext instCtx : ctx.instruccion()) {
            result = visit(instCtx);
        }
        return result;
    }

    @Override
    public Object visitInstruccion(MelodiXParser.InstruccionContext ctx) {
        try {
        if (ctx.declaracion() != null) {
            return visit(ctx.declaracion());
        } else if (ctx.asignacion() != null) {
            return visit(ctx.asignacion());
        } else if (ctx.salida() != null) {
            return visit(ctx.salida());
        } else if (ctx.entrada() != null) {
            return visit(ctx.entrada());
        } else if (ctx.decision() != null) {
            return visit(ctx.decision());
        } else if (ctx.repeticion() != null) {
            return visit(ctx.repeticion());
        }
        return 0;
        } catch (ErrorSemanticoException | ErrorLogicoException | ArithmeticException e) {
            cantidadErrores++;
            System.err.println(e.getClass().getSimpleName() + ": " + e.getMessage());
            return 0;
        }
    }

    // ==========================================
    // VARIABLES
    // ==========================================
    @Override
    public Object visitDeclaracion(MelodiXParser.DeclaracionContext ctx) {
        Object valor = visit(ctx.valor());
        String id = ctx.ID().getText();
        String tipo = ctx.tipo().getText();
        int linea = ctx.getStart().getLine();
        
        if (variables.containsKey(id)) {
            throw new ErrorSemanticoException(linea, "Variable [" + id + "] ya declarada.");
        }

        validarTipo(tipo, valor, linea);
        tipos.put(id, tipo);
        System.out.println("  [Declaracion] Creando [" + id + "] tipo [" + tipo + "] = " + valor);
        variables.put(id, valor);
        return 0;
    }

    @Override
    public Object visitAsignacion(MelodiXParser.AsignacionContext ctx) {
        Object valor = visit(ctx.valor());
        String id = ctx.ID().getText();
        int linea = ctx.getStart().getLine();
        
        if (!variables.containsKey(id)) {
            throw new ErrorSemanticoException(linea, "Variable [" + id + "] no declarada.");
        }

        validarTipo(tipos.get(id), valor, linea);
        System.out.println("  [Asignacion] Actualizando [" + id + "] = " + valor);
        variables.put(id, valor);
        return 0;
    }

    @Override
    public Object visitValor(MelodiXParser.ValorContext ctx) {
        if (ctx.expresion() != null) {
            return visit(ctx.expresion());
        } else if (ctx.secuencia() != null) {
            return visit(ctx.secuencia());
        }
        return 0;
    }

    @Override
    public Object visitSecuencia(MelodiXParser.SecuenciaContext ctx) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < ctx.LIT_NOTA().size(); i++) {
            sb.append(ctx.LIT_NOTA(i).getText());
            if (i < ctx.LIT_NOTA().size() - 1) sb.append("|");
        }
        sb.append("]");
        return sb.toString();
    }

    // ==========================================
    // EXPRESIONES POSTFIJAS (RPN) CON VALIDACIÓN DE PILA
    // ==========================================
    @Override
    public Object visitExpresion(MelodiXParser.ExpresionContext ctx) {
        if (ctx.atomo() != null) {
            return visit(ctx.atomo());
        } else if (ctx.operacion() != null) {
            return visit(ctx.operacion());
        }
        return 0;
    }

    @Override
    public Object visitOperacion(MelodiXParser.OperacionContext ctx) {
        int linea = ctx.getStart().getLine();
        
        List<Object> elementos = new ArrayList<>();
        List<String> operadores = new ArrayList<>();

        elementos.add(visit(ctx.atomo()));
        recolectarCola(ctx.cola(), elementos, operadores);

        int numAtomos = elementos.size();
        int numOperadores = operadores.size();

        // Validación estructural: por cada n átomos deben haber n-1 operadores
        if (numOperadores != numAtomos - 1) {
            throw new ErrorSemanticoException(linea, "Operación postfija mal formada. " +
                               "Se encontraron " + numAtomos + " operandos y " + numOperadores + " operadores.");
        }

        // Reconstrucción lineal de la pila RPN
        Stack<Object> pila = new Stack<>();
        pila.addAll(elementos);
        for (String op : operadores) {
            Object der = pila.pop();
            Object izq = pila.pop();
            pila.push(aplicarOperacion(izq, der, op, linea));
        }

        // VALIDACIÓN CLAVE: Al terminar, en la pila DEBE quedar exactamente 1 elemento.
        if (pila.size() > 1) {
            throw new ErrorSemanticoException(linea, "Expresión postfija incompleta: Faltan símbolos matemáticos. " +
                               "Han quedado " + (pila.size() - 1) + " números sin utilizar en la operación.");
        }

        return pila.isEmpty() ? 0.0 : pila.pop();
    }

    private void recolectarCola(MelodiXParser.ColaContext ctx, List<Object> elementos, List<String> operadores) {
        elementos.add(visit(ctx.atomo()));
        if (ctx.cola() != null) {
            recolectarCola(ctx.cola(), elementos, operadores);
        }
        operadores.add(ctx.operador().getText());
    }

    private boolean esOperador(String s) {
        return s.equals("+") || s.equals("-") || s.equals("*") || s.equals("/");
    }

    private Object aplicarOperacion(Object izq, Object der, String op, int linea) {
        double v1 = resolverValorNumerico(izq, linea);
        double v2 = resolverValorNumerico(der, linea);
        double resultado = 0;

        switch (op) {
            case "+": resultado = v1 + v2; break;
            case "-": resultado = v1 - v2; break;
            case "*": resultado = v1 * v2; break;
            case "/": 
                if (v2 == 0) {
                    throw new ErrorMatematicoException(linea, "Division por cero.");
                }
                resultado = v1 / v2; 
                break;
        }
        
        if (!Double.isFinite(resultado)) throw new ErrorMatematicoException(linea, "Resultado fuera de rango.");
        System.out.println("    [Math Postfijo] Operación: " + v1 + " " + op + " " + v2 + " = " + resultado);
        return resultado;
    }

    private double resolverValorNumerico(Object obj, int linea) {
        if (obj instanceof Number) {
            return ((Number) obj).doubleValue();
        } else if (obj instanceof String) {
            String texto = (String) obj;
            if (esNotaMusical(texto)) {
                return notaAMidi(texto);
            }
            try { 
                return Double.parseDouble(texto); 
            } catch (NumberFormatException e) { 
                throw new ErrorSemanticoException(linea, "Se esperaba un numero o una nota; recibido: " + obj);
            }
        }
        throw new ErrorSemanticoException(linea, "Se esperaba un numero o una nota.");
    }

    private boolean esNotaMusical(String nota) {
        return nota.matches("^(Do|Re|Mi|Fa|Sol|La|Si)(#|b)?[0-8]$") || nota.equals("Silencio");
    }

    private int notaAMidi(String nota) {
        if (nota == null || nota.equals("Silencio")) return 0;
        Pattern pattern = Pattern.compile("^(Do|Re|Mi|Fa|Sol|La|Si)(#|b)?([0-8])$");
        Matcher matcher = pattern.matcher(nota);
        
        if (!matcher.matches()) return 0;
        
        String nombreNota = matcher.group(1);
        String alteracion = matcher.group(2);
        int octava = Integer.parseInt(matcher.group(3));
        
        int semitonoBase = 0;
        switch (nombreNota) {
            case "Do":  semitonoBase = 0;  break;
            case "Re":  semitonoBase = 2;  break;
            case "Mi":  semitonoBase = 4;  break;
            case "Fa":  semitonoBase = 5;  break;
            case "Sol": semitonoBase = 7;  break;
            case "La":  semitonoBase = 9;  break;
            case "Si":  semitonoBase = 11; break;
        }
        
        if (alteracion != null) {
            if (alteracion.equals("#")) semitonoBase += 1;
            else if (alteracion.equals("b")) semitonoBase -= 1;
        }
        
        return (octava + 1) * 12 + semitonoBase;
    }

    @Override
    public Object visitAtomo(MelodiXParser.AtomoContext ctx) {
        if (ctx.NUMERO() != null) {
            double valor = Double.parseDouble(ctx.NUMERO().getText());
            if (!Double.isFinite(valor)) throw new ErrorMatematicoException(ctx.getStart().getLine(), "Numero fuera de rango.");
            return valor;
        } else if (ctx.LIT_NOTA() != null) {
            return ctx.LIT_NOTA().getText();
        } else if (ctx.LIT_RITMO() != null) {
            return ctx.LIT_RITMO().getText();
        } else if (ctx.ID() != null) {
            String id = ctx.ID().getText();
            int linea = ctx.getStart().getLine();
            if (!variables.containsKey(id)) {
                throw new ErrorSemanticoException(linea, "Variable [" + id + "] no declarada.");
            }
            return variables.get(id);
        } else if (ctx.expresion() != null) {
            return visit(ctx.expresion());
        }
        return 0;
    }

    @Override
    public Object visitDecision(MelodiXParser.DecisionContext ctx) {
        double izq = resolverValorNumerico(visit(ctx.expresion(0)), ctx.expresion(0).getStart().getLine());
        double der = resolverValorNumerico(visit(ctx.expresion(1)), ctx.expresion(1).getStart().getLine());
        
        if (izq < der) visit(ctx.bloque(0));
        else if (izq == der) visit(ctx.bloque(1));
        else visit(ctx.bloque(2));
        
        return 0;
    }

    @Override
    public Object visitRepeticion(MelodiXParser.RepeticionContext ctx) {
        double cantidad = resolverValorNumerico(visit(ctx.expresion()), ctx.expresion().getStart().getLine());
        if (cantidad <= 0 || cantidad != Math.floor(cantidad) || cantidad > Integer.MAX_VALUE)
            throw new ErrorLogicoException(ctx.expresion().getStart().getLine(), "Las repeticiones deben ser un entero positivo dentro de rango.");
        int veces = (int) cantidad;
        for (int i = 0; i < veces; i++) {
            int erroresAntes = cantidadErrores;
            visit(ctx.bloque());
            // El bloque ya reviso sus instrucciones. No repetir un ciclo que fallo.
            if (cantidadErrores > erroresAntes) break;
        }
        return 0;
    }

    @Override
    public Object visitSalida(MelodiXParser.SalidaContext ctx) {
        System.out.println("\n(O) SONANDO -----> " + visit(ctx.valor()) + "\n");
        return 0;
    }

    @Override
    public Object visitEntrada(MelodiXParser.EntradaContext ctx) {
        String id = ctx.ID().getText();
        int linea = ctx.getStart().getLine();
        if (!variables.containsKey(id)) throw new ErrorSemanticoException(linea, "Variable [" + id + "] no declarada.");
        System.out.print("\n(I) ESCUCHANDO [" + id + "]: > ");
        if (!scanner.hasNextLine()) throw new ErrorLogicoException(linea, "No hay entrada disponible.");
        String input = scanner.nextLine();
        Object valor;
        try { valor = Double.parseDouble(input); }
        catch (NumberFormatException e) { valor = input; }
        if (valor instanceof Double && !Double.isFinite((Double) valor))
            throw new ErrorMatematicoException(linea, "Entrada numerica fuera de rango.");
        validarTipo(tipos.get(id), valor, linea);
        variables.put(id, valor);
        return 0;
    }
}
