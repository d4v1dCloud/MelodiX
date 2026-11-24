package melodix;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

import org.antlr.v4.gui.Trees;
import org.antlr.v4.runtime.BaseErrorListener;
import org.antlr.v4.runtime.CharStream;
import org.antlr.v4.runtime.CharStreams;
import org.antlr.v4.runtime.CommonTokenStream;
import org.antlr.v4.runtime.RecognitionException;
import org.antlr.v4.runtime.Recognizer;

public class Main {

    private static final String EXTENSION = "mix";
    private static final String DIRBASE = "src/test/resources/";

    public static void main(String[] args) throws IOException {
        List<String> files = new ArrayList<>();
        boolean mostrarArbol = true;
        for (String arg : args) {
            if ("--sin-arbol".equals(arg)) mostrarArbol = false;
            else files.add(arg);
        }
        if (files.isEmpty()) files.add("test." + EXTENSION);
        System.out.println("Dirbase: " + DIRBASE);
        for (String file : files){
            System.out.println("START: " + file);

            CharStream in = CharStreams.fromFileName(DIRBASE + file);
            MelodiXLexer lexer = new MelodiXLexer(in);
            final int[] erroresSintaxis = {0};
            BaseErrorListener diagnosticos = new BaseErrorListener() {
                @Override
                public void syntaxError(Recognizer<?, ?> recognizer, Object token,
                        int linea, int columna, String mensaje, RecognitionException e) {
                    erroresSintaxis[0]++;
                    System.err.println("[Error " + (recognizer instanceof MelodiXLexer ? "lexico" : "sintactico")
                            + "] " + file + ": linea " + linea + ", columna " + (columna + 1) + ": " + mensaje);
                }
            };
            lexer.removeErrorListeners();
            lexer.addErrorListener(diagnosticos);
            CommonTokenStream tokens = new CommonTokenStream(lexer);

            tokens.fill();
            System.out.println("TOKENS: ");
            tokens.getTokens().forEach( token -> {
                System.out.println(
                    "Texto: " + token.getText() +
                    " | Tipos: " + MelodiXLexer.VOCABULARY.getSymbolicName(token.getType()) +
                    " | Ln  " + token.getLine() + ", Col " + token.getCharPositionInLine()
                );
            });

            if (erroresSintaxis[0] != 0) {
                System.err.println("No se ejecuta " + file + " porque contiene errores lexicos.");
                continue;
            }
            MelodiXParser parser = new MelodiXParser(tokens);
            parser.removeErrorListeners();
            parser.addErrorListener(diagnosticos);
            MelodiXParser.ProgramaContext tree = parser.programa();
            if (erroresSintaxis[0] != 0) {
                System.err.println("No se ejecuta el archivo porque contiene errores de sintaxis.");
                continue;
            }
            if (mostrarArbol) Trees.inspect(tree, parser);
            MelodiXCustomVisitor visitor = new MelodiXCustomVisitor();
            visitor.visit(tree);

            System.out.println("FINISH: " + file);
        }
    }
}
