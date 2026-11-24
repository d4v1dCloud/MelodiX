// Generated from c:/Users/David/Desktop/MelodX2/melodix/src/main/antlr4/melodix/MelodiX.g4 by ANTLR 4.13.1
import org.antlr.v4.runtime.tree.ParseTreeListener;

/**
 * This interface defines a complete listener for a parse tree produced by
 * {@link MelodiXParser}.
 */
public interface MelodiXListener extends ParseTreeListener {
	/**
	 * Enter a parse tree produced by {@link MelodiXParser#programa}.
	 * @param ctx the parse tree
	 */
	void enterPrograma(MelodiXParser.ProgramaContext ctx);
	/**
	 * Exit a parse tree produced by {@link MelodiXParser#programa}.
	 * @param ctx the parse tree
	 */
	void exitPrograma(MelodiXParser.ProgramaContext ctx);
	/**
	 * Enter a parse tree produced by {@link MelodiXParser#programas}.
	 * @param ctx the parse tree
	 */
	void enterProgramas(MelodiXParser.ProgramasContext ctx);
	/**
	 * Exit a parse tree produced by {@link MelodiXParser#programas}.
	 * @param ctx the parse tree
	 */
	void exitProgramas(MelodiXParser.ProgramasContext ctx);
	/**
	 * Enter a parse tree produced by {@link MelodiXParser#bloque}.
	 * @param ctx the parse tree
	 */
	void enterBloque(MelodiXParser.BloqueContext ctx);
	/**
	 * Exit a parse tree produced by {@link MelodiXParser#bloque}.
	 * @param ctx the parse tree
	 */
	void exitBloque(MelodiXParser.BloqueContext ctx);
	/**
	 * Enter a parse tree produced by {@link MelodiXParser#instruccion}.
	 * @param ctx the parse tree
	 */
	void enterInstruccion(MelodiXParser.InstruccionContext ctx);
	/**
	 * Exit a parse tree produced by {@link MelodiXParser#instruccion}.
	 * @param ctx the parse tree
	 */
	void exitInstruccion(MelodiXParser.InstruccionContext ctx);
	/**
	 * Enter a parse tree produced by {@link MelodiXParser#declaracion}.
	 * @param ctx the parse tree
	 */
	void enterDeclaracion(MelodiXParser.DeclaracionContext ctx);
	/**
	 * Exit a parse tree produced by {@link MelodiXParser#declaracion}.
	 * @param ctx the parse tree
	 */
	void exitDeclaracion(MelodiXParser.DeclaracionContext ctx);
	/**
	 * Enter a parse tree produced by {@link MelodiXParser#asignacion}.
	 * @param ctx the parse tree
	 */
	void enterAsignacion(MelodiXParser.AsignacionContext ctx);
	/**
	 * Exit a parse tree produced by {@link MelodiXParser#asignacion}.
	 * @param ctx the parse tree
	 */
	void exitAsignacion(MelodiXParser.AsignacionContext ctx);
	/**
	 * Enter a parse tree produced by {@link MelodiXParser#tipo}.
	 * @param ctx the parse tree
	 */
	void enterTipo(MelodiXParser.TipoContext ctx);
	/**
	 * Exit a parse tree produced by {@link MelodiXParser#tipo}.
	 * @param ctx the parse tree
	 */
	void exitTipo(MelodiXParser.TipoContext ctx);
	/**
	 * Enter a parse tree produced by {@link MelodiXParser#valor}.
	 * @param ctx the parse tree
	 */
	void enterValor(MelodiXParser.ValorContext ctx);
	/**
	 * Exit a parse tree produced by {@link MelodiXParser#valor}.
	 * @param ctx the parse tree
	 */
	void exitValor(MelodiXParser.ValorContext ctx);
	/**
	 * Enter a parse tree produced by {@link MelodiXParser#secuencia}.
	 * @param ctx the parse tree
	 */
	void enterSecuencia(MelodiXParser.SecuenciaContext ctx);
	/**
	 * Exit a parse tree produced by {@link MelodiXParser#secuencia}.
	 * @param ctx the parse tree
	 */
	void exitSecuencia(MelodiXParser.SecuenciaContext ctx);
	/**
	 * Enter a parse tree produced by {@link MelodiXParser#expresion}.
	 * @param ctx the parse tree
	 */
	void enterExpresion(MelodiXParser.ExpresionContext ctx);
	/**
	 * Exit a parse tree produced by {@link MelodiXParser#expresion}.
	 * @param ctx the parse tree
	 */
	void exitExpresion(MelodiXParser.ExpresionContext ctx);
	/**
	 * Enter a parse tree produced by {@link MelodiXParser#operacion}.
	 * @param ctx the parse tree
	 */
	void enterOperacion(MelodiXParser.OperacionContext ctx);
	/**
	 * Exit a parse tree produced by {@link MelodiXParser#operacion}.
	 * @param ctx the parse tree
	 */
	void exitOperacion(MelodiXParser.OperacionContext ctx);
	/**
	 * Enter a parse tree produced by {@link MelodiXParser#cola}.
	 * @param ctx the parse tree
	 */
	void enterCola(MelodiXParser.ColaContext ctx);
	/**
	 * Exit a parse tree produced by {@link MelodiXParser#cola}.
	 * @param ctx the parse tree
	 */
	void exitCola(MelodiXParser.ColaContext ctx);
	/**
	 * Enter a parse tree produced by {@link MelodiXParser#atomo}.
	 * @param ctx the parse tree
	 */
	void enterAtomo(MelodiXParser.AtomoContext ctx);
	/**
	 * Exit a parse tree produced by {@link MelodiXParser#atomo}.
	 * @param ctx the parse tree
	 */
	void exitAtomo(MelodiXParser.AtomoContext ctx);
	/**
	 * Enter a parse tree produced by {@link MelodiXParser#operador}.
	 * @param ctx the parse tree
	 */
	void enterOperador(MelodiXParser.OperadorContext ctx);
	/**
	 * Exit a parse tree produced by {@link MelodiXParser#operador}.
	 * @param ctx the parse tree
	 */
	void exitOperador(MelodiXParser.OperadorContext ctx);
	/**
	 * Enter a parse tree produced by {@link MelodiXParser#decision}.
	 * @param ctx the parse tree
	 */
	void enterDecision(MelodiXParser.DecisionContext ctx);
	/**
	 * Exit a parse tree produced by {@link MelodiXParser#decision}.
	 * @param ctx the parse tree
	 */
	void exitDecision(MelodiXParser.DecisionContext ctx);
	/**
	 * Enter a parse tree produced by {@link MelodiXParser#repeticion}.
	 * @param ctx the parse tree
	 */
	void enterRepeticion(MelodiXParser.RepeticionContext ctx);
	/**
	 * Exit a parse tree produced by {@link MelodiXParser#repeticion}.
	 * @param ctx the parse tree
	 */
	void exitRepeticion(MelodiXParser.RepeticionContext ctx);
	/**
	 * Enter a parse tree produced by {@link MelodiXParser#salida}.
	 * @param ctx the parse tree
	 */
	void enterSalida(MelodiXParser.SalidaContext ctx);
	/**
	 * Exit a parse tree produced by {@link MelodiXParser#salida}.
	 * @param ctx the parse tree
	 */
	void exitSalida(MelodiXParser.SalidaContext ctx);
	/**
	 * Enter a parse tree produced by {@link MelodiXParser#entrada}.
	 * @param ctx the parse tree
	 */
	void enterEntrada(MelodiXParser.EntradaContext ctx);
	/**
	 * Exit a parse tree produced by {@link MelodiXParser#entrada}.
	 * @param ctx the parse tree
	 */
	void exitEntrada(MelodiXParser.EntradaContext ctx);
}