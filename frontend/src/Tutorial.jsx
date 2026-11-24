import React, { useEffect, useState } from 'react';
import { BookOpen, Check, Copy, Download, Play, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { lessons } from './lessons';

export const DRAFT_KEY = 'melodix.editor-draft';
const PROGRESS_KEY = 'melodix.tutorial-progress';

function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '[]');
    return Array.isArray(saved) ? saved.filter(id => lessons.some(lesson => lesson.id === id)) : [];
  } catch { return []; }
}

export function getLessonId() {
  return lessons.find(lesson => location.hash === `#tutorial/${lesson.id}`)?.id || lessons[0].id;
}

export default function Tutorial({ Highlight, onTry }) {
  const [id, setId] = useState(getLessonId);
  const [completed, setCompleted] = useState(loadProgress);
  const [choice, setChoice] = useState(null);
  const [feedback, setFeedback] = useState(false);
  const [notice, setNotice] = useState('');
  const [resetPending, setResetPending] = useState(false);
  const index = lessons.findIndex(lesson => lesson.id === id);
  const lesson = lessons[index];

  useEffect(() => {
    function sync() { setId(getLessonId()); setChoice(null); setFeedback(false); setNotice(''); }
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  useEffect(() => {
    document.title = `${lesson.category} | Tutorial MelodiX`;
    document.getElementById('lesson-title')?.focus({ preventScroll: true });
    return () => { document.title = 'MelodiX — Tu código tiene ritmo'; };
  }, [id, lesson.category]);

  function saveProgress(next) {
    setCompleted(next);
    try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(next)); }
    catch { setNotice('Tu avance se conserva en esta visita; el navegador no permitió guardarlo.'); }
  }
  function verify() {
    setFeedback(true);
    if (choice === lesson.answer && !completed.includes(id)) saveProgress([...completed, id]);
  }
  async function copy() {
    try { await navigator.clipboard.writeText(lesson.code); setNotice('Código copiado.'); }
    catch { setNotice('No se pudo copiar. Selecciona el código o descarga el ejemplo.'); }
  }
  function download() {
    const url = URL.createObjectURL(new Blob([lesson.code + '\n'], { type: 'text/plain;charset=utf-8' }));
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = `${id}.mix`; anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice('Descarga del ejemplo solicitada.');
  }
  function navigate(nextId) { location.hash = `tutorial/${nextId}`; document.getElementById('tutorial-top')?.scrollIntoView({ behavior: 'instant' }); }

  return <div className="tutorial-page" id="tutorial-top">
    <div className="container tutorial-heading"><a href="#inicio" className="back-home"><ChevronLeft size={16} /> Página principal</a><span className="eyebrow dark"><BookOpen size={15} /> APRENDE MELODIX</span><h1>Una idea a la vez.<br /><span>Un compás más cerca.</span></h1><p>De tu primera partitura a tus propias decisiones. Aprende, explora un ejemplo y comprueba lo que entendiste.</p></div>
    <div className="container tutorial-layout">
      <aside className="lesson-sidebar" aria-label="Temas del tutorial"><div className="progress-heading"><strong>Tu recorrido</strong><span>{completed.length} / {lessons.length}</span></div><progress value={completed.length} max={lessons.length} aria-label="Lecciones completadas" /><p className="progress-note">{completed.length === lessons.length ? '¡Recorrido completo! Puedes repasar cualquier tema.' : 'Responde cada pregunta para guardar tu avance.'}</p><nav aria-label="Lecciones">{lessons.map((item, i) => <a key={item.id} href={`#tutorial/${item.id}`} aria-current={item.id === id ? 'page' : undefined}><span className="lesson-marker">{completed.includes(item.id) ? <Check size={15} aria-label="Completada" /> : String(i + 1).padStart(2, '0')}</span><span>{item.category}</span></a>)}</nav>
        {resetPending ? <div className="reset-confirm"><p>¿Borrar tu avance del tutorial?</p><button onClick={() => { saveProgress([]); setResetPending(false); setChoice(null); setFeedback(false); }}>Sí, reiniciar</button><button onClick={() => setResetPending(false)}>Cancelar</button></div> : <button className="reset-progress" onClick={() => setResetPending(true)} disabled={!completed.length}><RotateCcw size={14} /> Reiniciar avance</button>}
      </aside>
      <article className="lesson-content"><span className="eyebrow dark">LECCIÓN {index + 1} DE {lessons.length} · {lesson.category}</span><h2 id="lesson-title" tabIndex="-1">{lesson.title}</h2><p className="lesson-intro">{lesson.intro}</p><ul className="lesson-points">{lesson.points.map(point => <li key={point}>{point}</li>)}</ul>
        <div className="code-card lesson-code"><div className="code-toolbar"><span>{id}.mix</span><button onClick={copy}><Copy size={15} /> Copiar</button></div><pre tabIndex="0" aria-label={`Ejemplo de ${lesson.category}`}><code><Highlight text={lesson.code} /></code></pre><div className="code-footer"><button onClick={download}><Download size={15} /> Descargar .mix</button><button className="try-code" onClick={() => onTry(lesson)}><Play size={14} /> Probar código</button></div></div>
        {lesson.input && <div className="input-guide"><strong>Entrada para este ejemplo</strong><code>{lesson.input}</code><span>Escríbela cuando escuchar solicite un valor.</span></div>}
        <details className="expected-output"><summary>Ver salida esperada de sonar</summary><pre>{lesson.output}</pre><p>{lesson.explanation}</p><p className="reference-note">Referencia explicativa; no es una ejecución en el navegador. El intérprete también muestra mensajes de diagnóstico.</p></details>
        <section className="knowledge-check" aria-labelledby="question-title"><span className="eyebrow dark">PONLO EN PRÁCTICA</span><h3 id="question-title">{lesson.question}</h3><fieldset><legend className="sr-only">Selecciona una respuesta</legend>{lesson.options.map((option, i) => <label key={option} className={choice === i ? 'selected' : ''}><input type="radio" name={`answer-${id}`} value={i} checked={choice === i} onChange={() => { setChoice(i); setFeedback(false); }} /><span>{option}</span></label>)}</fieldset><button className="button check-answer" disabled={choice === null} onClick={verify}>Comprobar respuesta</button>{feedback && <div role="status" className={`answer-feedback ${choice === lesson.answer ? 'correct' : 'retry'}`}><strong>{choice === lesson.answer ? '¡Correcto! Lección completada.' : 'Inténtalo otra vez.'}</strong><p>{lesson.feedback}</p></div>}</section>
        <p className="lesson-notice" role="status">{notice}</p><div className="lesson-pagination">{index > 0 ? <button onClick={() => navigate(lessons[index - 1].id)}><ChevronLeft size={17} /> Anterior</button> : <a href="#inicio">Volver al inicio</a>}{index < lessons.length - 1 ? <button onClick={() => navigate(lessons[index + 1].id)}>Siguiente lección <ChevronRight size={17} /></button> : <button onClick={() => onTry(lesson)}><Play size={16} /> Preparar mi ejemplo</button>}</div>
      </article>
    </div>
  </div>;
}
