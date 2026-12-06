import { describe, it, expect } from 'vitest';
import { checkPractice } from './practice-validation';
import { lessons } from './lessons';
const result = output => ({ success: true, output, errors: [] });
describe('Validacion de retos', () => {
  it('no acredita el ejemplo inicial ni instrucciones comentadas ni solo una salida parecida', () => {
    const lesson = lessons[0];
    expect(checkPractice(lesson.id, lesson.code, '', result(lesson.output))).toEqual([]);
    expect(checkPractice(lesson.id, lesson.code + '\n~ Re4 sonar . <<', '', result('Do4\n7.0\nRe4'))).toEqual([]);
    expect(checkPractice(lesson.id, lesson.code, '', result('Do4\n7.0\nRe4'))).toEqual([]);
    expect(checkPractice(lesson.id, lesson.code.replace('\n<<', '\nRe4 sonar .\n<<'), '', result('Do4\n7.0\nRe4'))).toEqual([0]);
  });
  it('comprueba los cambios y resultados de cada reto de un paso', () => {
    for (const [id, source, input, output] of [
      ['tipos', 'Mi4 -> tono . [Do4|Mi4|Sol4] -> frase .', '', 'Mi4\n3.0\nnegra\n[Do4|Mi4|Sol4]'],
      ['expresiones', '8,3,- sonar .', '', '5.0\n3.0\n10.0\n2.5\n14.0\n62.0'],
      ['entrada-salida', 'tono escuchar .', 'Mi4', 'Mi4'],
      ['repeticiones', '2 -> vueltas : compas .', '', 'Do4\nDo4\nRe4'],
    ]) {
      expect(checkPractice(id, source, input, result(output))).toEqual([0]);
      expect(checkPractice(id, source, input, result('otro resultado'))).toEqual([]);
      expect(checkPractice(id, source, input, { success: false, output, errors: [] })).toEqual([]);
    }
  });
  it('exige ejecutar ambos casos de decisiones y del proyecto', () => {
    for (const [id, first, second, out1, out2] of [
      ['decisiones', '[3;3]', '[4;3]', 'Re4', 'Mi4'],
      ['proyecto', '4 -> vueltas : compas .', '5 -> vueltas : compas .', 'Re4', 'Silencio'],
    ]) {
      expect(checkPractice(id, second, '', result(out2))).toEqual([]);
      const done = checkPractice(id, first, '', result(out1));
      expect(done).toEqual([0]);
      expect(checkPractice(id, second, '', result(out2), done)).toEqual([0, 1]);
    }
  });
  it('exige observar el error antes de acreditar su correccion', () => {
    expect(checkPractice('errores', '10,2,/ sonar .', '', result('5.0'))).toEqual([]);
    const done = checkPractice('errores', '10,0,/ sonar .', '', { success: false, output: '', errors: [{ type: 'matematico' }] });
    expect(done).toEqual([0]);
    expect(checkPractice('errores', '10,2,/ sonar .', '', result('5.0'), done)).toEqual([0, 1]);
  });
});
