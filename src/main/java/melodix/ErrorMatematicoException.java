package melodix;

public class ErrorMatematicoException extends ArithmeticException {
    public ErrorMatematicoException(int linea, String mensaje) {
        super("[Error Matematico L" + linea + "] " + mensaje);
    }
}
