package melodix.web;

import com.google.gson.*;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.regex.Pattern;

/** API local. Ninguna ejecucion cambia System.in/out ni finaliza la JVM del servidor. */
public final class ApiServer {
    private static final Gson JSON = new Gson();
    private static final int BODY_LIMIT = 128 * 1024;
    private static final int SOURCE_LIMIT = 64 * 1024;
    private static final int INPUT_LIMIT = 16 * 1024;
    private static final int OUTPUT_LIMIT = 64 * 1024;
    private static final int TIMEOUT_SECONDS = 3;
    private static final Semaphore SLOTS = new Semaphore(2);
    private static final Pattern DIAGNOSTIC = Pattern.compile("\\[Error ([^ ]+) L(\\d+)(?: C(\\d+))?\\] (.*)");
    private record Diagnostic(String type, Integer line, Integer column, String message) {}
    private record Result(boolean success, String output, String logs, List<Diagnostic> errors,
                          int exitCode, boolean timedOut, boolean truncated, long durationMs) {}

    public static void main(String[] args) throws IOException {
        int port = args.length == 0 ? 8080 : Integer.parseInt(args[0]);
        var server = HttpServer.create(new InetSocketAddress("127.0.0.1", port), 16);
        var executor = Executors.newFixedThreadPool(4);
        server.setExecutor(executor);
        server.createContext("/api/health", exchange -> {
            try (exchange) {
                if (!exchange.getRequestURI().getPath().equals("/api/health")) { send(exchange, 404, Map.of("message", "Ruta no encontrada.")); return; }
                if (!exchange.getRequestMethod().equals("GET")) { send(exchange, 405, Map.of("message", "Utiliza GET.")); return; }
                send(exchange, 200, Map.of("status", "ok", "interpreter", "Java + ANTLR4 + Visitor", "timeoutSeconds", TIMEOUT_SECONDS));
            }
        });
        server.createContext("/api/execute", ApiServer::execute);
        server.createContext("/api/", exchange -> {
            try (exchange) { send(exchange, 404, Map.of("message", "Ruta no encontrada.")); }
        });
        Runtime.getRuntime().addShutdownHook(new Thread(() -> { server.stop(0); executor.shutdownNow(); }));
        server.start();
        System.out.println("API MelodiX: http://127.0.0.1:" + port);
        System.out.println("Cada programa usa el interprete original en una JVM independiente.");
    }

    private static void execute(HttpExchange exchange) throws IOException {
        try (exchange) {
            if (!exchange.getRequestURI().getPath().equals("/api/execute")) { send(exchange, 404, Map.of("message", "Ruta no encontrada.")); return; }
            if (!exchange.getRequestMethod().equals("POST")) { send(exchange, 405, Map.of("message", "Utiliza POST con JSON.")); return; }
            if (!allowedOrigin(exchange.getRequestHeaders().getFirst("Origin"))) {
                send(exchange, 403, Map.of("message", "Origen no permitido. Abre el frontend local de MelodiX.")); return;
            }
            String contentType = exchange.getRequestHeaders().getFirst("Content-Type");
            if (contentType == null || !contentType.split(";", 2)[0].trim().equalsIgnoreCase("application/json")) {
                send(exchange, 415, Map.of("message", "Se requiere Content-Type application/json.")); return;
            }
            byte[] body = exchange.getRequestBody().readNBytes(BODY_LIMIT + 1);
            if (body.length > BODY_LIMIT) { send(exchange, 413, Map.of("message", "La solicitud supera 128 KiB.")); return; }
            String source;
            String input;
            try {
                var request = JsonParser.parseString(new String(body, StandardCharsets.UTF_8)).getAsJsonObject();
                if (!isString(request.get("source")) || (request.has("input") && !isString(request.get("input")))) throw new IllegalArgumentException();
                source = request.get("source").getAsString();
                input = request.has("input") ? request.get("input").getAsString() : "";
                if (source.isBlank()) throw new IllegalArgumentException();
            } catch (JsonParseException | IllegalStateException | IllegalArgumentException error) {
                send(exchange, 400, Map.of("message", "Envia source como texto no vacio e input como texto opcional.")); return;
            }
            if (source.getBytes(StandardCharsets.UTF_8).length > SOURCE_LIMIT || input.getBytes(StandardCharsets.UTF_8).length > INPUT_LIMIT) {
                send(exchange, 413, Map.of("message", "Limites: codigo de 64 KiB y entradas de 16 KiB.")); return;
            }
            if (!SLOTS.tryAcquire()) { send(exchange, 429, Map.of("message", "Hay dos programas en ejecucion. Intenta de nuevo en unos segundos.")); return; }
            try {
                send(exchange, 200, run(source, input));
            } catch (InterruptedException error) {
                Thread.currentThread().interrupt();
                send(exchange, 503, Map.of("message", "La ejecucion fue interrumpida."));
            } catch (IOException error) {
                send(exchange, 500, Map.of("message", "No se pudo iniciar o leer el interprete Java."));
            } finally { SLOTS.release(); }
        }
    }

    private static boolean isString(JsonElement element) {
        return element != null && element.isJsonPrimitive() && element.getAsJsonPrimitive().isString();
    }

    private static boolean allowedOrigin(String value) {
        if (value == null) return true; // Clientes locales como curl y las pruebas.
        try {
            var origin = URI.create(value);
            return origin.getScheme().equals("http") && Set.of("localhost", "127.0.0.1").contains(origin.getHost())
                    && Set.of(5173, 4173, 8080).contains(origin.getPort());
        } catch (RuntimeException error) { return false; }
    }

    private static Result run(String source, String input) throws IOException, InterruptedException {
        long start = System.nanoTime();
        String executable = Path.of(System.getProperty("java.home"), "bin", System.getProperty("os.name").startsWith("Windows") ? "java.exe" : "java").toString();
        var process = new ProcessBuilder(executable, "-Xmx64m", "-Xss1m", "-Dfile.encoding=UTF-8", "-cp",
                System.getProperty("java.class.path"), InterpreterWorker.class.getName()).redirectErrorStream(true).start();
        var truncated = new AtomicBoolean(false);
        var capture = new ByteArrayOutputStream();
        var reader = Thread.ofVirtual().start(() -> {
            try (var stream = process.getInputStream()) {
                byte[] buffer = new byte[4096];
                int read;
                while ((read = stream.read(buffer)) != -1) {
                    int allowed = Math.min(read, OUTPUT_LIMIT - capture.size());
                    capture.write(buffer, 0, allowed);
                    if (allowed < read) { truncated.set(true); process.destroyForcibly(); break; }
                }
            } catch (IOException ignored) { /* El cierre forzado puede cerrar el stream. */ }
        });
        boolean timedOut = false;
        int exitCode;
        try {
            try (var stdin = process.getOutputStream()) {
                stdin.write(JSON.toJson(Map.of("source", source, "input", input)).getBytes(StandardCharsets.UTF_8));
            }
            if (!process.waitFor(TIMEOUT_SECONDS, TimeUnit.SECONDS)) {
                timedOut = true;
                process.destroyForcibly();
                process.waitFor();
            }
            reader.join();
            exitCode = process.exitValue();
        } finally {
            if (process.isAlive()) process.destroyForcibly();
        }
        String logs = capture.toString(StandardCharsets.UTF_8).replace("\r\n", "\n");
        var errors = new ArrayList<Diagnostic>();
        var output = new ArrayList<String>();
        for (String line : logs.split("\\R")) {
            var match = DIAGNOSTIC.matcher(line);
            if (match.find()) errors.add(new Diagnostic(match.group(1).toLowerCase(Locale.ROOT), Integer.valueOf(match.group(2)),
                    match.group(3) == null ? null : Integer.valueOf(match.group(3)), match.group(4)));
            String marker = "(O) SONANDO -----> ";
            int position = line.indexOf(marker);
            if (position >= 0) output.add(line.substring(position + marker.length()));
        }
        if (truncated.get()) errors.add(new Diagnostic("limite", null, null, "La salida supero 64 KiB. Se detuvo el proceso."));
        else if (timedOut) errors.add(new Diagnostic("tiempo", null, null, "El programa supero el limite de 3 segundos y fue detenido."));
        else if (exitCode != 0 && errors.isEmpty()) errors.add(new Diagnostic("ejecucion", null, null, "El interprete termino de forma inesperada. Revisa el registro completo."));
        return new Result(exitCode == 0 && errors.isEmpty(), String.join("\n", output), logs, errors,
                exitCode, timedOut, truncated.get(), TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - start));
    }

    private static void send(HttpExchange exchange, int status, Object body) throws IOException {
        byte[] bytes = JSON.toJson(body).getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        exchange.getResponseHeaders().set("Cache-Control", "no-store");
        exchange.getResponseHeaders().set("X-Content-Type-Options", "nosniff");
        exchange.sendResponseHeaders(status, bytes.length);
        exchange.getResponseBody().write(bytes);
    }
}
