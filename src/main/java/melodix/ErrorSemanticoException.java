package melodix;

public class ErrorSemanticoException extends RuntimeException {
    public ErrorSemanticoException(int linea, String mensaje) {
        super("[Error Semantico L" + linea + "] " + mensaje);
    }
}
