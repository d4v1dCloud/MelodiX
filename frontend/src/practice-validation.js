// Comprueba el cambio solicitado y la salida real del interprete, sin ejecutar codigo JS del alumno.
export const practiceChecks = {
  introduccion: [{ label: 'Agregar Re4 al final', code: /Re4sonar\.<<$/, output: 'Do4\n7.0\nRe4' }],
  tipos: [{ label: 'Mostrar Mi4 y agregar Sol4 a frase', code: /Mi4->tono(?:\:nota)?\./, also: /\[Do4\|Mi4\|Sol4\]->frase/, output: 'Mi4\n3.0\nnegra\n[Do4|Mi4|Sol4]' }],
  expresiones: [{ label: 'Calcular 8 menos 3', code: /8,3,-sonar\./, output: '5.0\n3.0\n10.0\n2.5\n14.0\n62.0' }],
  'entrada-salida': [{ label: 'Leer y mostrar Mi4', code: /tonoescuchar\./, input: 'Mi4', output: 'Mi4' }],
  decisiones: [
    { label: 'Ejecutar [3;3]: puente', code: /\[3;3\]/, output: 'Re4' },
    { label: 'Ejecutar [4;3]: estribillo', code: /\[4;3\]/, output: 'Mi4' },
  ],
  repeticiones: [{ label: 'Repetir Do4 dos veces', code: /2->vueltas(?:\:compas)?\./, output: 'Do4\nDo4\nRe4' }],
  errores: [
    { label: 'Detectar la division por cero', code: /10,0,\//, error: 'matematico' },
    { label: 'Corregir y obtener 5.0', code: /10,2,\//, output: '5.0' },
  ],
  proyecto: [
    { label: 'Ejecutar con vueltas = 4', code: /4->vueltas(?:\:compas)?\./, output: 'Re4' },
    { label: 'Ejecutar con vueltas = 5', code: /5->vueltas(?:\:compas)?\./, output: 'Silencio' },
  ],
};

export function checkPractice(id, source, input, result, completed = []) {
  const checks = practiceChecks[id] || [];
  const code = source.replace(/~\|[\s\S]*?\|~|~[^\n]*/g, '').replace(/\s+/g, '');
  // Los retos de varios pasos se completan en el orden indicado.
  const next = checks.length === 1 ? [] : [...completed];
  const index = checks.length && next.length === checks.length
    ? checks.length - 1 : checks.findIndex((_, i) => !next.includes(i));
  const check = checks[index];
  if (!check) return next;
  const matches = check.code.test(code) && (!check.also || check.also.test(code))
    && (check.input === undefined || input.trim() === check.input)
    && (check.error
      ? !result.success && result.errors.some(error => error.type === check.error)
      : result.success && result.output.replace(/\r\n/g, '\n').trim() === check.output);
  if (matches && !next.includes(index)) next.push(index);
  if (!matches && next.includes(index)) next.splice(next.indexOf(index), 1);
  return next;
}
