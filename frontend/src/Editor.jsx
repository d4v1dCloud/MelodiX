import React, { useEffect, useRef, useState } from 'react';
import { Play, Square, Upload, Download, Trash2, FileCode2, Terminal, BookOpen, RotateCcw, ChevronLeft } from 'lucide-react';
import { lessons } from './lessons';
import { DRAFT_KEY, WORKSPACE_KEY, TUTORIAL_WORKSPACE_KEY, MAX_SOURCE_BYTES, MAX_INPUT_BYTES, byteLength, exportFilename, loadDraft, validDraft } from './editor-storage';
import './editor.css';
import CodeEditor from './CodeEditor';
import { checkPractice, practiceChecks } from './practice-validation';

const errorNames = { lexico: 'Error léxico', sintactico: 'Error sintáctico', semantico: 'Error semántico', logico: 'Error lógico', matematico: 'Error matemático', tiempo: 'Tiempo agotado', limite: 'Límite de salida', ejecucion: 'Error de ejecución' };

function initialWorkspace(draft, initialCode) {
  if (validDraft(draft)) return { code: draft.code, input: draft.input || '', filename: `${draft.id || 'ejemplo-tutorial'}.mix`, practiceId: draft.practiceId, storageKey: TUTORIAL_WORKSPACE_KEY };
  try {
    const saved = JSON.parse(localStorage.getItem(WORKSPACE_KEY) || 'null');
    if (validDraft(saved) && !saved.practiceId) return { code: saved.code, input: typeof saved.input === 'string' ? saved.input : '', filename: typeof saved.filename === 'string' ? exportFilename(saved.filename) : 'mi-composicion.mix' };
  } catch { /* El editor funciona aunque el almacenamiento este bloqueado. */ }
  return { code: initialCode, input: '', filename: 'primera-composicion.mix' };
}

export default function Editor({ draft, initialCode, onDraftConsumed }) {
  const [workspace] = useState(() => initialWorkspace(draft || loadDraft(), initialCode));
  const storageKey = workspace.storageKey || WORKSPACE_KEY;
  const [code, setCode] = useState(workspace.code);
  const [input, setInput] = useState(workspace.input);
  const [filename, setFilename] = useState(workspace.filename);
  const [practiceId, setPracticeId] = useState(workspace.practiceId || null);
  const practice = lessons.find(lesson => lesson.id === practiceId);
  const [practiceSteps, setPracticeSteps] = useState([]);
  const [practiceAttempted, setPracticeAttempted] = useState(false);
  const checks = practiceChecks[practiceId] || [];
  const [result, setResult] = useState(null);
  const [running, setRunning] = useState(false);
  const [connection, setConnection] = useState('checking');
  const [message, setMessage] = useState(draft ? 'Ejemplo del tutorial cargado. Revisa las entradas antes de ejecutar.' : 'Tu código se ejecutará con el intérprete Java original.');
  const [requestError, setRequestError] = useState('');
  const [selectedExample, setSelectedExample] = useState('');
  const [pendingReplace, setPendingReplace] = useState(null);
  const [snapshot, setSnapshot] = useState(null);
  const [cursor, setCursor] = useState({ line: 1, column: 1 });
  const [storageWarning, setStorageWarning] = useState('');
  const codeEditor = useRef(null);
  const fileInput = useRef(null);
  const controller = useRef(null);
  const active = useRef(false);
  const healthController = useRef(null);
  const replaceDialog = useRef(null);

  useEffect(() => {
    if (pendingReplace && !replaceDialog.current.open) replaceDialog.current.showModal();
    else if (!pendingReplace && replaceDialog.current.open) replaceDialog.current.close();
  }, [pendingReplace]);

  useEffect(() => {
    document.title = 'Editor | MelodiX';
    try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* Borrador ya recibido en memoria. */ }
    onDraftConsumed();
    return () => { controller.current?.abort(); healthController.current?.abort(); document.title = 'MelodiX — Tu código tiene ritmo'; };
  }, []);

  useEffect(() => {
    const save = () => {
      try { localStorage.setItem(storageKey, JSON.stringify({ code, input, filename, practiceId })); setStorageWarning(''); }
      catch { setStorageWarning('No se pudo guardar el borrador en este navegador. Descarga tu archivo para conservarlo.'); }
    };
    const timer = setTimeout(() => {
      save();
    }, 350);
    return () => {
      clearTimeout(timer);
      // Guardar tambien al navegar inmediatamente a otra seccion.
      try { localStorage.setItem(storageKey, JSON.stringify({ code, input, filename, practiceId })); } catch { /* Aviso en la proxima visita. */ }
    };
  }, [code, input, filename, practiceId, storageKey]);

  async function checkConnection() {
    healthController.current?.abort();
    const abort = new AbortController(); healthController.current = abort;
    const timer = setTimeout(() => abort.abort(), 4000);
    setConnection('checking');
    try {
      const response = await fetch('/api/health', { signal: abort.signal });
      const data = await response.json();
      if (!response.ok || data.status !== 'ok') throw new Error();
      setConnection('online');
    } catch { if (healthController.current === abort) setConnection('offline'); }
    finally { clearTimeout(timer); }
  }
  useEffect(() => { checkConnection(); }, []);

  async function run() {
    if (active.current) return;
    if (!code.trim()) { setRequestError('Escribe o carga un programa antes de ejecutar.'); return; }
    if (byteLength(code) > MAX_SOURCE_BYTES || byteLength(input) > MAX_INPUT_BYTES) { setRequestError('Máximo: 64 KiB de código y 16 KiB de entradas.'); return; }
    active.current = true; setRunning(true); setRequestError(''); setResult(null);
    const submitted = { code, input }; setSnapshot(submitted);
    const abort = new AbortController(); controller.current = abort;
    let clientTimeout = false;
    const timer = setTimeout(() => { clientTimeout = true; abort.abort(); }, 15000);
    try {
      const response = await fetch('/api/execute', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: abort.signal, body: JSON.stringify({ source: submitted.code, input: submitted.input }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || `El servidor respondió HTTP ${response.status}.`);
      if (typeof data.success !== 'boolean' || !Array.isArray(data.errors)) throw new Error('El servidor devolvió una respuesta inesperada.');
      setResult(data); setConnection('online');
      if (practice) {
        setPracticeSteps(previous => checkPractice(practiceId, submitted.code, submitted.input, data, previous));
        setPracticeAttempted(true);
      }
      setMessage(data.success ? 'Ejecución terminada.' : `Se encontraron ${data.errors.length} errores. Revisa los diagnósticos indicados.`);
    } catch (error) {
      if (error.name === 'AbortError') setRequestError(clientTimeout ? 'El servidor no respondió a tiempo. Comprueba la conexión con Java.' : 'Solicitud cancelada. El proceso Java termina por su límite de tiempo si seguía activo.');
      else { setRequestError(error.message.includes('fetch') || error instanceof SyntaxError ? 'No se pudo conectar con la API Java. Inicia el backend y vuelve a intentar.' : error.message); }
    } finally { clearTimeout(timer); active.current = false; setRunning(false); }
  }

  function replaceWorkspace(next) {
    setCode(next.code); setInput(next.input || ''); setFilename(exportFilename(next.filename));
    setPracticeId(null);
    setPracticeSteps([]); setPracticeAttempted(false);
    setResult(null); setRequestError(''); setSnapshot(null); setPendingReplace(null);
    setCursor({ line: 1, column: 1 });
    setMessage(next.message || 'Programa cargado.');
    codeEditor.current?.resetScroll();
  }
  function askReplace(next) {
    if (code.trim() && (code !== next.code || input !== (next.input || ''))) setPendingReplace(next);
    else replaceWorkspace(next);
  }
  function loadExample() {
    if (selectedExample === 'demo') askReplace({ code: initialCode, input: '', filename: 'primera-composicion.mix', message: 'Ejemplo inicial cargado.' });
    else {
      const lesson = lessons.find(item => item.id === selectedExample);
      if (lesson) askReplace({ code: lesson.code, input: lesson.input || '', filename: `${lesson.id}.mix`, message: `Ejemplo cargado: ${lesson.title}.` });
    }
  }
  async function importFile(event) {
    const file = event.target.files?.[0]; event.target.value = '';
    if (!file) return;
    if (!/\.mix$/i.test(file.name)) { setRequestError('Selecciona un archivo con extensión .mix.'); return; }
    if (file.size > MAX_SOURCE_BYTES) { setRequestError('El archivo supera el máximo de 64 KiB.'); return; }
    try {
      const text = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer()).replace(/^\uFEFF/, '');
      askReplace({ code: text, input: '', filename: file.name, message: `Archivo importado: ${file.name}. Revisa las entradas si usa escuchar.` });
    } catch { setRequestError('No se pudo leer el archivo. Guárdalo como texto UTF-8 con extensión .mix.'); }
  }
  function exportFile() {
    const name = exportFilename(filename); setFilename(name);
    const url = URL.createObjectURL(new Blob([code], { type: 'text/plain;charset=utf-8' }));
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = name; anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage(`Descarga solicitada: ${name}.`);
  }
  function jumpToError(error) {
    if (error.line) codeEditor.current?.selectLine(error.line, error.column || 1);
  }
  const changed = snapshot && (code !== snapshot.code || input !== snapshot.input);
  const lineCount = code.split('\n').length;

  return <div className="editor-page"><div className="container editor-heading"><a className="back-home" href="#tutorial"><ChevronLeft size={16} /> Volver al tutorial</a><div className="editor-heading-row"><div><span className="eyebrow dark">LABORATORIO MELODIX</span><h1>Tu próxima partitura.</h1><p>Escribe, ejecuta y descubre lo que hace tu código.</p></div><button className={`connection ${connection}`} onClick={checkConnection} title="Comprobar conexión con Java"><RotateCcw size={14} />{connection === 'online' ? 'Java conectado' : connection === 'checking' ? 'Comprobando Java…' : 'Java sin conexión'}</button></div>
      {connection === 'offline' && <aside className="backend-help"><strong>Inicia el intérprete en otra terminal</strong><code>powershell -ExecutionPolicy Bypass -File scripts/start-backend.ps1</code><p>Ejecuta este comando desde la raíz de MelodiX. Después pulsa el estado de conexión para comprobarlo.</p></aside>}
    </div>
    <div className="container editor-workspace"><div className="editor-main">{practice && <aside className="practice-brief" aria-labelledby="editor-practice-title"><span>AHORA TÚ</span><h2 id="editor-practice-title">Haz un cambio pequeño</h2><p>{practice.practice}</p>{practiceId === 'entrada-salida' && <button className="practice-input" onClick={() => setInput('Mi4')} disabled={running}>Usar Mi4 como entrada{input === 'Mi4' ? ' (lista)' : ''}</button>}<ol className="practice-checks">{checks.map((check, i) => <li key={check.label}>{practiceSteps.includes(i) ? '✓' : '○'} {check.label}</li>)}</ol><p className="practice-feedback" role="status">{running ? 'Comprobando el reto...' : changed ? 'El código cambió. Ejecuta para comprobar el resultado actual.' : practiceSteps.length === checks.length && checks.length ? '¡Reto completado! Tu resultado cumple lo solicitado.' : practiceAttempted ? `Todavía falta: ${checks.find((_, i) => !practiceSteps.includes(i))?.label}. Revisa el cambio y vuelve a ejecutar.` : 'Ejecuta tu cambio para comprobar el reto.'}</p><a href={`#tutorial/${practice.id}`}>Volver a la lección</a></aside>}<section className="source-panel" aria-labelledby="source-title"><div className="source-titlebar"><h2 id="source-title"><FileCode2 size={18} /> Código fuente</h2><label>Nombre del archivo<input aria-label="Nombre del archivo" value={filename} maxLength={100} onChange={e => setFilename(e.target.value)} /></label></div>
      <div className="editor-toolbar"><button onClick={() => fileInput.current.click()} disabled={running}><Upload size={15} /> Importar .mix</button><button onClick={exportFile}><Download size={15} /> Exportar .mix</button><button onClick={() => askReplace({ code: '', input: '', filename: 'mi-composicion.mix', message: 'Editor y entradas limpios.' })} disabled={running}><Trash2 size={15} /> Limpiar editor</button><input ref={fileInput} type="file" accept=".mix" className="sr-only" aria-label="Seleccionar archivo MelodiX" onChange={importFile} tabIndex={-1} /></div>
      <div className="syntax-legend" aria-label="Colores de la sintaxis"><span className="legend-keyword"><i aria-hidden="true" />Palabras clave</span><span className="legend-type"><i aria-hidden="true" />Tipos</span><span className="legend-note"><i aria-hidden="true" />Notas</span><span className="legend-rhythm"><i aria-hidden="true" />Ritmos</span><span className="legend-number"><i aria-hidden="true" />Números</span></div>
      <CodeEditor ref={codeEditor} value={code} onChange={setCode} onCursorChange={setCursor} onRun={run} />
      <div className="editor-statusbar"><span>Línea {cursor.line}, columna {cursor.column}</span><span>{lineCount} líneas · {byteLength(code).toLocaleString('es-MX')} bytes · UTF-8</span></div></section>
      <div className="execution-bar"><button className="button run-button" onClick={run} disabled={running || !code.trim()}><Play size={17} fill="currentColor" />{running ? 'Ejecutando en Java…' : 'Ejecutar programa'}</button>{running ? <button className="cancel-run" onClick={() => controller.current?.abort()}><Square size={14} /> Cancelar solicitud</button> : <span>Ctrl + Enter para ejecutar · límite de 3 s</span>}</div>
      <section className="console-panel" aria-labelledby="console-title"><div className="console-titlebar"><h2 id="console-title"><Terminal size={18} /> Consola</h2><button onClick={() => { setResult(null); setRequestError(''); setSnapshot(null); setMessage('Consola limpia.'); }} disabled={running}><Trash2 size={14} /> Limpiar consola</button></div><div className="console-body" aria-live="polite" aria-busy={running}>{running && <p className="console-placeholder">Analizando y ejecutando con ANTLR4 + Visitor…</p>}{requestError && <p className="request-error" role="alert">{requestError}</p>}{changed && <p className="stale-result">El código o las entradas cambiaron. Este resultado pertenece a la ejecución anterior.</p>}{result && <><div className={`execution-result ${result.success ? 'success' : 'failed'}`}><strong>{result.success ? 'Ejecución correcta' : 'Ejecución detenida'}</strong><span>{result.durationMs} ms · salida {result.exitCode}</span></div>{result.output ? <pre className="program-output">{result.output}</pre> : <p className="console-placeholder">{result.success ? 'El programa terminó sin instrucciones sonar que mostrar.' : 'No se produjo salida de sonar antes de detenerse.'}</p>}{result.errors.map((error, i) => <div key={i} className="diagnostic"><strong>{errorNames[error.type] || 'Error'}</strong><p>{error.message}</p>{error.line && <button disabled={changed} onClick={() => jumpToError(error)}>Ir a línea {error.line}{error.column ? `, columna ${error.column}` : ''}</button>}</div>)}</>}{!running && !result && !requestError && <p className="console-placeholder">Los resultados aparecerán aquí cuando ejecutes tu programa.</p>}</div></section></div>
      <aside className="editor-side">
      <section className="examples-panel"><BookOpen size={21} /><h2>Empieza con una idea</h2><p>Carga el ejemplo inicial o uno de los temas del tutorial.</p><label htmlFor="example-select">Programa de ejemplo</label><select id="example-select" value={selectedExample} onChange={e => setSelectedExample(e.target.value)}><option value="">Selecciona un ejemplo</option><option value="demo">Primera composición</option>{[...new Set(lessons.map(l => l.group))].map(group => <optgroup label={group} key={group}>{lessons.filter(l => l.group === group).map(l => <option key={l.id} value={l.id}>{l.category}</option>)}</optgroup>)}</select><button className="load-example" onClick={loadExample} disabled={!selectedExample || running}>Cargar ejemplo</button><a href="#tutorial">Consultar el tutorial</a></section>
      <div className="editor-tips"><strong>Tu intérprete, en la web.</strong><p>La ejecución usa Java y tus reglas originales. Las operaciones inválidas detienen ese programa; puedes corregirlo y volver a ejecutar.</p><p>Los límites de tiempo y salida protegen el servidor local sin cambiar la sintaxis.</p></div></aside></div>
    <div className="container editor-notices"><p role="status">{message}</p>{storageWarning && <p className="request-error">{storageWarning}</p>}</div>
    <dialog ref={replaceDialog} className="replace-dialog" aria-labelledby="replace-title" onCancel={() => setPendingReplace(null)}><h2 id="replace-title">¿Reemplazar el programa actual?</h2><p>El código y las entradas se reemplazarán. Puedes cancelar y exportar tu archivo antes de continuar.</p><div><button autoFocus onClick={() => setPendingReplace(null)}>Cancelar</button><button className="confirm-replace" onClick={() => pendingReplace && replaceWorkspace(pendingReplace)}>Reemplazar</button></div></dialog>
  </div>;
}
