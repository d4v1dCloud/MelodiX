package melodix;

public class ErrorLogicoException extends RuntimeException {
    public ErrorLogicoException(int linea, String mensaje) {
        super("[Error Logico L" + linea + "] " + mensaje);
    }
}
