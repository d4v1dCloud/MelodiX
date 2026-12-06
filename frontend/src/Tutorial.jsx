import React, { useEffect, useState } from 'react';
import { BookOpen, Check, Copy, Download, Play, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { glossary, lessons } from './lessons';

export { DRAFT_KEY } from './editor-storage';
// Nueva edición: las lecciones anteriores no acreditan el contenido ampliado.
const PROGRESS_KEY = 'melodix.tutorial-progress-v3';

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
  const [showSolution, setShowSolution] = useState(false);
  const [outlineOpen, setOutlineOpen] = useState(() => window.matchMedia('(min-width: 761px)').matches);
  const index = lessons.findIndex(lesson => lesson.id === id);
  const lesson = lessons[index];

  useEffect(() => {
    function sync() {
      setId(getLessonId()); setChoice(null); setFeedback(false); setNotice('');
      setShowSolution(false);
      if (window.matchMedia('(max-width: 760px)').matches) setOutlineOpen(false);
      document.getElementById('lesson-title')?.scrollIntoView({ behavior: 'instant', block: 'start' });
    }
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
    <div className="container tutorial-heading"><a href="#inicio" className="back-home"><ChevronLeft size={16} /> Página principal</a><span className="eyebrow dark"><BookOpen size={15} /> APRENDE CON CÓDIGO · {lessons.length} LECCIONES</span><h1>Menos teoría.<br /><span>Más código en acción.</span></h1><p>Mira el ejemplo, prueba un cambio y comprueba qué pasa. Desde cero, sin saber Java ni música.</p></div>
    <div className="container tutorial-layout">
      <aside className="lesson-sidebar" aria-label="Temas del tutorial"><div className="progress-heading"><strong>Tu recorrido</strong><span>{completed.length} / {lessons.length}</span></div><progress value={completed.length} max={lessons.length} aria-label="Lecciones completadas" /><p className="progress-note">{completed.length === lessons.length ? '¡Recorrido completo! Puedes repasar cualquier tema.' : 'Responde la pregunta de cada lección para guardar tu avance.'}</p><details className="course-outline" open={outlineOpen} onToggle={event => setOutlineOpen(event.currentTarget.open)}><summary>Ver las {lessons.length} lecciones</summary><nav aria-label="Lecciones">{[...new Set(lessons.map(item => item.group))].map(group => <div className="lesson-group" key={group}><h3>{group}</h3>{lessons.map((item, i) => item.group === group && <a key={item.id} href={`#tutorial/${item.id}`} aria-current={item.id === id ? 'page' : undefined}><span className="lesson-marker">{completed.includes(item.id) ? <Check size={15} aria-label="Completada" /> : String(i + 1).padStart(2, '0')}</span><span>{item.category}</span></a>)}</div>)}</nav></details>
        {resetPending ? <div className="reset-confirm"><p>¿Borrar tu avance del tutorial?</p><button onClick={() => { saveProgress([]); setResetPending(false); setChoice(null); setFeedback(false); }}>Sí, reiniciar</button><button onClick={() => setResetPending(false)}>Cancelar</button></div> : <button className="reset-progress" onClick={() => setResetPending(true)} disabled={!completed.length}><RotateCcw size={14} /> Reiniciar avance</button>}
      </aside>
      <article className="lesson-content"><span className="eyebrow dark">LECCIÓN {index + 1} DE {lessons.length} · {lesson.category}</span><h2 id="lesson-title" tabIndex="-1">{lesson.title}</h2><p className="lesson-intro">{lesson.intro}</p>
        <div className="lesson-demo"><div className="lesson-demo-source">
        <div className="code-card lesson-code"><div className="code-toolbar"><span>{id}.mix</span><button onClick={copy}><Copy size={15} /> Copiar</button></div><pre tabIndex="0" aria-label={`Ejemplo de ${lesson.category}`}><code><Highlight text={lesson.code} /></code></pre><div className="code-footer"><button onClick={download}><Download size={15} /> Descargar .mix</button><button className="try-code" onClick={() => onTry(lesson)}><Play size={14} /> Probar código</button></div></div>
        </div><section className="demo-result" aria-label="Salida esperada"><span className="eyebrow dark">SALIDA ESPERADA</span><pre>{lesson.output}</pre><p>{lesson.explanation}</p>{lesson.input && <div className="input-guide"><strong>Entrada del ejemplo</strong><code>{lesson.input}</code><span>Escríbela en Entradas del programa del editor.</span></div>}<small>Referencia de sonar. Pulsa Probar código para ejecutarlo.</small></section></div>
        <section className="code-walkthrough" aria-labelledby="reading-title"><h3 id="reading-title">Así se lee</h3><div className="code-step-list">{lesson.steps.map((item, i) => <div className="code-step" key={`${id}-${i}`}><span className="step-number">{i + 1}</span><div><pre><code><Highlight text={item.fragment} /></code></pre><p>{item.text}</p></div></div>)}</div></section>
        <details className="common-mistake" key={`pitfall-${id}`}><summary>Evita este error</summary><p>{lesson.pitfall}</p></details>
        <details className="symbol-reference" key={`symbols-${id}`}><summary>Consultar símbolos y palabras</summary><dl>{glossary.map(([symbol, meaning]) => <div key={symbol}><dt>{symbol}</dt><dd>{meaning}</dd></div>)}</dl></details>
        <section className="mini-practice" aria-labelledby="practice-title"><span className="eyebrow dark">AHORA TÚ</span><h3 id="practice-title">Haz un cambio pequeño</h3><p>{lesson.practice}</p><button className="button practice-run" onClick={() => onTry(lesson, { practice: true })}><Play size={14} /> Abrir en el editor</button><button className="reveal-solution" aria-expanded={showSolution} aria-controls="practice-solution" onClick={() => setShowSolution(!showSolution)}>{showSolution ? 'Ocultar explicación' : 'Ver solución'}</button>{showSolution && <pre id="practice-solution">{lesson.solution}</pre>}</section>
        <section className="knowledge-check" aria-labelledby="question-title"><span className="eyebrow dark">PONLO EN PRÁCTICA</span><h3 id="question-title">{lesson.question}</h3><fieldset><legend className="sr-only">Selecciona una respuesta</legend>{lesson.options.map((option, i) => <label key={option} className={choice === i ? 'selected' : ''}><input type="radio" name={`answer-${id}`} value={i} checked={choice === i} onChange={() => { setChoice(i); setFeedback(false); }} /><span>{option}</span></label>)}</fieldset><button className="button check-answer" disabled={choice === null} onClick={verify}>Comprobar respuesta</button>{feedback && <div role="status" className={`answer-feedback ${choice === lesson.answer ? 'correct' : 'retry'}`}><strong>{choice === lesson.answer ? '¡Correcto! Lección completada.' : 'Inténtalo otra vez.'}</strong><p>{lesson.feedback}</p></div>}</section>
        <p className="lesson-notice" role="status">{notice}</p><div className="lesson-pagination">{index > 0 ? <button onClick={() => navigate(lessons[index - 1].id)}><ChevronLeft size={17} /> Anterior</button> : <a href="#inicio">Volver al inicio</a>}{index < lessons.length - 1 ? <button onClick={() => navigate(lessons[index + 1].id)}>Siguiente lección <ChevronRight size={17} /></button> : <button onClick={() => onTry(lesson)}><Play size={16} /> Preparar mi ejemplo</button>}</div>
      </article>
    </div>
  </div>;
}
