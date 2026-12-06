package melodix;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.PrintStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.List;

/** Ejecuta todas las pruebas reunidas en test.mix. */
public class DiagnosticosTest {
    private static void exigir(boolean condicion, String mensaje) {
        if (!condicion) throw new AssertionError(mensaje);
    }

    public static void main(String[] args) throws Exception {
        ByteArrayOutputStream errores = new ByteArrayOutputStream();
        ByteArrayOutputStream resultados = new ByteArrayOutputStream();
        PrintStream errOriginal = System.err, outOriginal = System.out;
        InputStream inOriginal = System.in;
        try (PrintStream err = new PrintStream(errores, true, "UTF-8");
                PrintStream out = new PrintStream(resultados, true, "UTF-8")) {
            System.setErr(err);
            System.setOut(out);
            System.setIn(new ByteArrayInputStream("Do4\n".getBytes(StandardCharsets.UTF_8)));
            Main.main(new String[]{"--sin-arbol", "test.mix"});
        } finally {
            System.setErr(errOriginal);
            System.setOut(outOriginal);
            System.setIn(inOriginal);
        }
        String diagnosticos = new String(errores.toByteArray(), StandardCharsets.UTF_8);
        String salida = new String(resultados.toByteArray(), StandardCharsets.UTF_8);
        List<String> lineas = Files.readAllLines(Paths.get("src/test/resources/test.mix"), StandardCharsets.UTF_8);
        int nuevosCasos = 0;
        for (int i = 0; i < lineas.size(); i++) {
            String linea = lineas.get(i);
            int marca = linea.indexOf("~ ESPERA: ");
            if (marca < 0) continue;
            nuevosCasos++;
            String categoria = linea.substring(marca + "~ ESPERA: ".length()).trim();
            String clase = switch (categoria) {
                case "semantico" -> "Semantico";
                case "matematico" -> "Matematico";
                default -> "Logico";
            };
            exigir(diagnosticos.contains("[Error " + clase + " L" + (i + 1) + "]"),
                    "Falta error esperado en linea " + (i + 1) + ": " + linea + "\n" + diagnosticos);
        }
        exigir(nuevosCasos >= 75, "Faltan casos nuevos");
        exigir(!diagnosticos.contains("[Error sintactico]"), "Hay errores de sintaxis activos: " + diagnosticos);
        exigir(!diagnosticos.contains("[Error lexico]"), "Hay errores lexicos: " + diagnosticos);
        exigir(salida.contains("(O) SONANDO -----> 14.0"), "No se ejecuto la prueba valida");
        exigir(salida.contains("(O) SONANDO -----> 62.0"), "Resultado MIDI incorrecto");
        exigir(salida.contains("(O) SONANDO -----> 9.0"), "Orden de resta incorrecto");
        exigir(!salida.contains("[Declaracion] divisionInvalida"), "Se guardo una division invalida");
        exigir(!salida.contains("[Declaracion] nuevaDivision"), "Se guardo una division invalida nueva");
        exigir(!salida.contains("[Declaracion] desbordado"), "Se guardo un resultado infinito");
        exigir(salida.contains("(O) SONANDO -----> 999.0"), "No se continuo hasta el final");
        System.out.println("OK: test.mix muestra los casos adicionales con sus lineas y ejecuta las pruebas validas.");
    }
}
