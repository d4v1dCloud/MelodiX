import test from 'node:test';
import assert from 'node:assert/strict';
import { lessons } from '../src/lessons.js';
import { byteLength, exportFilename, MAX_SOURCE_BYTES } from '../src/editor-storage.js';

const endpoint = process.env.MELODIX_API_URL || 'http://127.0.0.1:8080';
const program = instruction => `prueba partitura >>\n${instruction}\n<<`;
async function execute(source, input = '') {
  const response = await fetch(`${endpoint}/api/execute`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ source, input }),
  });
  assert.equal(response.status, 200);
  return response.json();
}

test('API Java real y ejemplos del tutorial', async t => {
  const health = await fetch(`${endpoint}/api/health`);
  assert.equal(health.status, 200);
  assert.equal((await health.json()).status, 'ok');
  for (const lesson of lessons) {
    await t.test(`Ejecutar ${lesson.id}`, async () => {
      const result = await execute(lesson.code, lesson.input || '');
      assert.equal(result.success, true, result.logs);
      assert.equal(result.output, lesson.output);
      assert.equal(result.exitCode, 0);
    });
  }

  for (const [name, source, type, input] of [
    ['carácter desconocido', program('@ Do4 sonar .'), 'lexico'],
    ['punto ausente', program('Do4 sonar'), 'sintactico'],
    ['variable no declarada', program('ausente sonar .'), 'semantico'],
    ['tipos incompatibles', program('5 -> tono : nota .'), 'semantico'],
    ['declaración duplicada', program('Do4 -> tono : nota . Re4 -> tono : nota .'), 'semantico'],
    ['repetición inválida', program('>> Do4 sonar . << [0] eco .'), 'logico'],
    ['división entre cero', program('10,0,/ sonar .'), 'matematico'],
    ['número fuera de rango', program(`${'9'.repeat(400)} sonar .`), 'matematico'],
    ['entrada p incompatible', program('Do4 -> tono : nota . tono escuchar .'), 'semantico', 'p'],
    ['entrada numérica incompatible con nota', program('Do4 -> tono : nota . tono escuchar .'), 'semantico', '60'],
    ['entrada ausente', program('Do4 -> tono : nota . tono escuchar .'), 'logico'],
  ]) {
    await t.test(`Error: ${name}`, async () => {
      const result = await execute(source, input || '');
      assert.equal(result.success, false);
      assert.equal(result.errors[0].type, type, result.logs);
      assert.ok(result.errors[0].line >= 1);
      assert.notEqual(result.exitCode, 0);
    });
  }

  await t.test('escuchar conserva el orden de varias entradas', async () => {
    const result = await execute(program('Do4 -> tono : nota . 1 -> veces : compas . tono escuchar . veces escuchar . tono sonar . veces sonar .'), 'Mi4\n3');
    assert.equal(result.success, true, result.logs);
    assert.equal(result.output, 'Mi4\n3.0');
  });
  await t.test('descarta la instruccion invalida y continua con las siguientes', async () => {
    const result = await execute(program('Do4 sonar . 1,0,/ sonar . Re4 sonar .'));
    assert.equal(result.output, 'Do4\nRe4');
    assert.equal(result.errors[0].type, 'matematico');
  });
  await t.test('reune errores semanticos, matematicos, logicos y de escuchar con sus lineas', async () => {
    const result = await execute(program([
      'Do4 -> tono : nota .',
      'tono escuchar .',
      '10,0,/ -> fallo : compas .',
      'ausente sonar .',
      '>> Do4 sonar . << [0] eco .',
      'tono escuchar .',
      'tono sonar .',
      '999 sonar .',
    ].join('\n')), 'p\nRe4');
    assert.equal(result.success, false);
    assert.equal(result.exitCode, 1);
    assert.deepEqual(result.errors.map(({ type, line }) => [type, line]), [
      ['semantico', 3], ['matematico', 4], ['semantico', 5], ['logico', 6],
    ]);
    assert.equal(result.output, 'Re4\n999.0');
    assert.doesNotMatch(result.logs, /\[Declaracion\] Creando \[fallo\]/);
  });
  await t.test('un eco con errores revisa el bloque una vez y continua fuera del ciclo', async () => {
    const result = await execute(program('>>\n ausente sonar .\n 1,0,/ sonar .\n<< [1000000] eco .\nRe4 sonar .'));
    assert.deepEqual(result.errors.map(error => error.type), ['semantico', 'matematico']);
    assert.equal(result.output, 'Re4');
    assert.equal(result.timedOut, false);
    assert.equal(result.truncated, false);
  });
  await t.test('reune errores lexicos y sintacticos sin ejecutar un arbol invalido', async () => {
    const result = await execute(program('@\n$\nDo4 sonar\nRe4 sonar'));
    assert.ok(result.errors.filter(error => error.type === 'lexico').length >= 2, result.logs);
    assert.ok(result.errors.some(error => error.type === 'sintactico'), result.logs);
    assert.equal(result.output, '');
    assert.equal(result.exitCode, 2);
  });
  await t.test('dos procesos no comparten variables ni entrada', async () => {
    const source = program('1 -> valor : compas . valor escuchar . valor sonar .');
    const results = await Promise.all([execute(source, '12'), execute(source, '34')]);
    assert.deepEqual(results.map(result => result.output), ['12.0', '34.0']);
    assert.ok(results.every(result => result.success));
  });
  await t.test('límite de salida detiene el proceso', async () => {
    const result = await execute(program('>> 1 sonar . << [1000000] eco .'));
    assert.equal(result.truncated, true);
    assert.equal(result.success, false);
    assert.ok(result.errors.some(error => error.type === 'limite'));
    assert.ok(byteLength(result.logs) <= 65540);
  });
  await t.test('límite de tiempo detiene un eco sin salida', async () => {
    const result = await execute(program('>> << [2147483647] eco .'));
    assert.equal(result.timedOut, true, result.logs);
    assert.ok(result.errors.some(error => error.type === 'tiempo'));
  });
  await t.test('servidor sigue disponible después de System.exit y los límites', async () => {
    assert.equal((await execute(program('Re4 sonar .'))).output, 'Re4');
  });
  await t.test('solicitud inválida se rechaza', async () => {
    for (const body of ['{', JSON.stringify({ source: 42 }), JSON.stringify({ source: '' }), JSON.stringify({ source: 'Do4', input: [] })]) {
      const response = await fetch(`${endpoint}/api/execute`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
      assert.equal(response.status, 400);
    }
    const large = await fetch(`${endpoint}/api/execute`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ source: 'a'.repeat(MAX_SOURCE_BYTES + 1) }) });
    assert.equal(large.status, 413);
    const forbidden = await fetch(`${endpoint}/api/execute`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://example.com' }, body: JSON.stringify({ source: program('Do4 sonar .') }) });
    assert.equal(forbidden.status, 403);
  });
  await t.test('transporte por proxy Vite', async () => {
    const response = await fetch('http://127.0.0.1:5173/api/execute', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ source: program('Sol4 sonar .') }) });
    assert.equal(response.status, 200);
    assert.equal((await response.json()).output, 'Sol4');
  });
  await t.test('nombre exportado conserva extensión y elimina rutas', () => {
    assert.equal(exportFilename('prueba.MIX'), 'prueba.mix');
    assert.equal(exportFilename('../../archivo.mix'), 'archivo.mix');
    assert.equal(exportFilename(''), 'mi-composicion.mix');
  });
});
