import { describe, it, expect } from 'vitest';
import { EditorState } from '@codemirror/state';
import { ensureSyntaxTree } from '@codemirror/language';
import { highlightTree } from '@lezer/highlight';
import { melodixLanguage, melodixHighlight } from './melodix-language';

function highlighted(state) {
  const tokens = [];
  const tree = ensureSyntaxTree(state, state.doc.length, 1000);
  expect(tree).not.toBeNull();
  highlightTree(tree, melodixHighlight, (from, to, style) => tokens.push({ text: state.doc.sliceString(from, to), style }));
  return tokens;
}
const stateFor = doc => EditorState.create({ doc, extensions: [melodixLanguage] });

describe('Resaltado de MelodiX', () => {
  it('distingue tipos, palabras clave, notas, ritmos, numeros y operadores', () => {
    const tokens = highlighted(stateFor('inicio partitura >>\nDo#4 -> tono : nota .\nSib3 sonar .\nSilencio sonar .\nnegra -> pulso : ritmo .\n2.5,3,+ sonar .\n<<'));
    for (const [text, style] of [['inicio', 'mix-variable'], ['partitura', 'mix-keyword'], ['Do#4', 'mix-note'], ['Sib3', 'mix-note'], ['Silencio', 'mix-note'], ['nota', 'mix-type'], ['negra', 'mix-rhythm'], ['2.5', 'mix-number'], ['->', 'mix-operator']]) {
      expect(tokens.some(token => token.text === text && token.style === style), text).toBe(true);
    }
  });
  it('respeta los comentarios de linea y retoma el color en la siguiente linea', () => {
    const tokens = highlighted(stateFor('~ Do4 sonar .\nRe4 sonar .'));
    expect(tokens.find(token => token.text.includes('Do4')).style).toBe('mix-comment');
    expect(tokens.find(token => token.text === 'Re4').style).toBe('mix-note');
  });
  it('mantiene comentarios de bloque entre lineas y continua tras el cierre', () => {
    const tokens = highlighted(stateFor('~| comentario\nDo4 sonar .\n|~ Re4 sonar .'));
    expect(tokens.find(token => token.text.includes('Do4')).style).toBe('mix-comment');
    expect(tokens.find(token => token.text === 'Re4').style).toBe('mix-note');
    expect(tokens.filter(token => token.style === 'mix-keyword').map(token => token.text)).toEqual(['sonar']);
  });
  it('no trata identificadores largos como palabras reservadas', () => {
    const tokens = highlighted(stateFor('sonarExtra nota2 negraExtra'));
    expect(tokens.every(token => token.style === 'mix-variable')).toBe(true);
  });
  it('actualiza colores al editar y cerrar un comentario de bloque', () => {
    let state = stateFor('~| comentario\nDo4 sonar .');
    expect(highlighted(state).some(token => token.style === 'mix-note')).toBe(false);
    const insert = state.doc.line(2).from;
    state = state.update({ changes: { from: insert, insert: '|~ ' } }).state;
    expect(highlighted(state).some(token => token.text === 'Do4' && token.style === 'mix-note')).toBe(true);
  });
});
