import React, { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { EditorState } from '@codemirror/state';
import { EditorView, lineNumbers, highlightActiveLine, highlightActiveLineGutter, keymap, drawSelection, highlightSpecialChars } from '@codemirror/view';
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands';
import { bracketMatching, syntaxHighlighting } from '@codemirror/language';
import { melodixLanguage, melodixHighlight } from './melodix-language';
import './code-editor.css';

const theme = EditorView.theme({
  '&': { height: '100%', backgroundColor: '#132e27', color: '#dcebd5' },
  '.cm-scroller': { overflow: 'auto', fontFamily: "Consolas, 'Courier New', monospace", fontSize: '14px', lineHeight: '24px' },
  '.cm-content': { padding: '18px 0', caretColor: '#d6ffad' },
  '.cm-line': { padding: '0 16px' },
  '.cm-gutters': { backgroundColor: '#112a23', color: '#77967c', border: 'none', minWidth: '44px' },
  '.cm-lineNumbers .cm-gutterElement': { padding: '0 9px 0 12px' },
  '.cm-activeLine': { backgroundColor: '#b7e68a09' },
  '.cm-activeLineGutter': { color: '#c3f277', backgroundColor: '#1d3b2b' },
  '.cm-cursor, .cm-dropCursor': { borderLeftColor: '#d6ffad' },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': { backgroundColor: '#477d5370' },
  '&.cm-focused': { outline: '2px solid #79a34f', outlineOffset: '-2px' },
  '.cm-matchingBracket': { backgroundColor: '#5d855447', color: '#e7ffce' },
}, { dark: true });

const CodeEditor = forwardRef(function CodeEditor({ value, onChange, onCursorChange, onRun }, ref) {
  const host = useRef(null);
  const editor = useRef(null);
  const callbacks = useRef({ onChange, onCursorChange, onRun });
  callbacks.current = { onChange, onCursorChange, onRun };

  useImperativeHandle(ref, () => ({
    resetScroll() {
      const view = editor.current;
      if (view) view.dispatch({ selection: { anchor: 0 }, effects: EditorView.scrollIntoView(0, { y: 'start' }) });
    },
    selectLine(number, column = 1) {
      const view = editor.current;
      if (!view) return;
      const line = view.state.doc.line(Math.max(1, Math.min(number, view.state.doc.lines)));
      const anchor = line.from + Math.max(0, Math.min(column - 1, line.length));
      view.dispatch({ selection: { anchor, head: line.to }, effects: EditorView.scrollIntoView(anchor, { y: 'center' }) });
      view.focus();
      view.dom.scrollIntoView({ block: 'nearest' });
    },
  }), []);

  useLayoutEffect(() => {
    const view = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: value,
        extensions: [
          theme, lineNumbers(), highlightActiveLine(), highlightActiveLineGutter(),
          drawSelection(), highlightSpecialChars(), history(), bracketMatching(),
          melodixLanguage, syntaxHighlighting(melodixHighlight),
          EditorState.tabSize.of(2),
          EditorView.contentAttributes.of({ 'aria-label': 'Código fuente MelodiX', 'aria-multiline': 'true', spellcheck: 'false', autocapitalize: 'off', autocorrect: 'off' }),
          // Tab conserva la navegacion por teclado. Ctrl/Cmd + Enter ejecuta.
          keymap.of([{ key: 'Mod-Enter', run: () => { callbacks.current.onRun(); return true; } }, ...defaultKeymap, ...historyKeymap]),
          EditorView.updateListener.of(update => {
            if (update.docChanged) callbacks.current.onChange(update.state.doc.toString());
            if (update.docChanged || update.selectionSet) {
              const position = update.state.selection.main.head;
              const line = update.state.doc.lineAt(position);
              callbacks.current.onCursorChange({ line: line.number, column: position - line.from + 1 });
            }
          }),
        ],
      }),
    });
    editor.current = view;
    return () => { view.destroy(); editor.current = null; };
  }, []);

  useEffect(() => {
    const view = editor.current;
    if (view && value !== view.state.doc.toString()) {
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: value }, selection: { anchor: 0 }, effects: EditorView.scrollIntoView(0, { y: 'start' }) });
    }
  }, [value]);

  return <div className="melodix-code-editor" ref={host} />;
});

export default CodeEditor;
