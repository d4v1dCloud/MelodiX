import { StreamLanguage, HighlightStyle } from '@codemirror/language';
import { tags } from '@lezer/highlight';

const types = new Set(['nota', 'ritmo', 'melodia', 'compas']);
const keywords = new Set(['partitura', 'verso', 'puente', 'estribillo', 'acorde', 'eco', 'sonar', 'escuchar']);
const rhythms = new Set(['redonda', 'blanca', 'negra', 'corchea', 'semicorchea']);

function blockComment(stream, state) {
  const end = stream.string.indexOf('|~', stream.pos);
  if (end === -1) stream.skipToEnd();
  else { stream.pos = end + 2; state.inBlockComment = false; }
  return 'comment';
}

// Solo resaltado visual basado en MelodiX.g4. El analisis y la ejecucion
// siguen siendo responsabilidad de ANTLR y el Visitor Java originales.
export const melodixLanguage = StreamLanguage.define({
  name: 'MelodiX',
  startState: () => ({ inBlockComment: false }),
  token(stream, state) {
    if (state.inBlockComment) return blockComment(stream, state);
    if (stream.eatSpace()) return null;
    if (stream.match('~|')) { state.inBlockComment = true; return blockComment(stream, state); }
    if (stream.match('~')) { stream.skipToEnd(); return 'comment'; }
    if (stream.match(/(?:Do|Re|Mi|Fa|Sol|La|Si)(?:#|b)?[0-8]|Silencio/)) return 'musicalNote';
    if (stream.match(/[0-9]+(?:\.[0-9]+)?/)) return 'number';
    if (stream.match(/->|>>|<<|[+*/-]/)) return 'operator';
    if (stream.match(/[a-z][a-zA-Z0-9_]*/)) {
      const word = stream.current();
      if (types.has(word)) return 'typeName';
      if (keywords.has(word)) return 'keyword';
      if (rhythms.has(word)) return 'musicalRhythm';
      return 'variableName';
    }
    if (stream.match(/[()[\]]/)) return 'bracket';
    if (stream.match(/[.,:;|]/)) return 'punctuation';
    stream.next();
    return 'invalid';
  },
  tokenTable: { musicalNote: tags.atom, musicalRhythm: tags.string },
  languageData: { commentTokens: { line: '~', block: { open: '~|', close: '|~' } } },
});

export const melodixHighlight = HighlightStyle.define([
  { tag: tags.keyword, class: 'mix-keyword' },
  { tag: tags.typeName, class: 'mix-type' },
  { tag: tags.atom, class: 'mix-note' },
  { tag: tags.string, class: 'mix-rhythm' },
  { tag: tags.number, class: 'mix-number' },
  { tag: tags.operator, class: 'mix-operator' },
  { tag: [tags.bracket, tags.punctuation], class: 'mix-punctuation' },
  { tag: tags.comment, class: 'mix-comment' },
  { tag: tags.variableName, class: 'mix-variable' },
  { tag: tags.invalid, class: 'mix-invalid' },
]);
