package melodix.web;

import com.google.gson.JsonParser;
import melodix.MelodiXLexer;
import melodix.MelodiXParser;
import melodix.MelodiXCustomVisitor;
import org.antlr.v4.runtime.*;
import java.io.ByteArrayInputStream;
import java.io.PrintStream;
import java.nio.charset.StandardCharsets;

/** Adaptador de transporte: usa la gramatica y el Visitor originales en otra JVM. */
public final class InterpreterWorker {
    public static void main(String[] args) throws Exception {
        // JDK/Windows puede usar la pagina de codigos de la consola para stdout.
        // El transporte HTTP y la captura del padre usan UTF-8 explicitamente.
        System.setOut(new PrintStream(System.out, true, StandardCharsets.UTF_8));
        System.setErr(new PrintStream(System.err, true, StandardCharsets.UTF_8));
        var request = JsonParser.parseString(new String(System.in.readAllBytes(), StandardCharsets.UTF_8)).getAsJsonObject();
        String source = request.get("source").getAsString();
        String input = request.get("input").getAsString();
        // Scanner del Visitor conserva su comportamiento: una linea por escuchar.
        System.setIn(new ByteArrayInputStream(input.getBytes(StandardCharsets.UTF_8)));
        var lexer = new MelodiXLexer(CharStreams.fromString(source));
        final int[] errors = {0};
        var listener = new BaseErrorListener() {
            @Override
            public void syntaxError(Recognizer<?, ?> recognizer, Object token, int line, int column,
                                    String message, RecognitionException cause) {
                errors[0]++;
                String type = recognizer instanceof MelodiXLexer ? "lexico" : "sintactico";
                System.err.println("[Error " + type + " L" + line + " C" + (column + 1) + "] " + message);
            }
        };
        lexer.removeErrorListeners();
        lexer.addErrorListener(listener);
        var tokens = new CommonTokenStream(lexer);
        tokens.fill();
        var parser = new MelodiXParser(tokens);
        parser.removeErrorListeners();
        parser.addErrorListener(listener);
        var tree = parser.programa();
        if (errors[0] != 0) System.exit(2);
        var visitor = new MelodiXCustomVisitor();
        visitor.visit(tree);
        if (visitor.getCantidadErrores() > 0) System.exit(1);
    }
}
