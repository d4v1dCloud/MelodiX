import React, { useEffect, useState } from 'react';
import { BookOpen, Check, Copy, Download, Play, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { glossary, lessons } from './lessons';

export { DRAFT_KEY } from './editor-storage';
// Nueva edición: las lecciones anteriores no acreditan el contenido ampliado.
const PROGRESS_KEY = 'melodix.tutorial-progress-v2';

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
  const [readingStep, setReadingStep] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [outlineOpen, setOutlineOpen] = useState(() => window.matchMedia('(min-width: 761px)').matches);
  const index = lessons.findIndex(lesson => lesson.id === id);
  const lesson = lessons[index];

  useEffect(() => {
    function sync() {
      setId(getLessonId()); setChoice(null); setFeedback(false); setNotice('');
      setReadingStep(0); setShowSolution(false);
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
    <div className="container tutorial-heading"><a href="#inicio" className="back-home"><ChevronLeft size={16} /> Página principal</a><span className="eyebrow dark"><BookOpen size={15} /> MELODIX DESDE CERO · 18 LECCIONES</span><h1>No necesitas saber programar.<br /><span>Vamos paso a paso.</span></h1><p>Primero entiende una instrucción, después combina ideas. No necesitas saber Java ni teoría musical.</p><ol className="learning-method"><li><strong>1. Lee</strong> una idea pequeña.</li><li><strong>2. Sigue</strong> el ejemplo por partes.</li><li><strong>3. Practica</strong> y comprueba tu respuesta.</li></ol></div>
    <div className="container tutorial-layout">
      <aside className="lesson-sidebar" aria-label="Temas del tutorial"><div className="progress-heading"><strong>Tu recorrido</strong><span>{completed.length} / {lessons.length}</span></div><progress value={completed.length} max={lessons.length} aria-label="Lecciones completadas" /><p className="progress-note">{completed.length === lessons.length ? '¡Recorrido completo! Puedes repasar cualquier tema.' : 'Responde cada pregunta para guardar tu avance. Esta edición comienza un recorrido nuevo de 18 lecciones.'}</p><details className="course-outline" open={outlineOpen} onToggle={event => setOutlineOpen(event.currentTarget.open)}><summary>Ver las 18 lecciones</summary><nav aria-label="Lecciones">{[...new Set(lessons.map(item => item.group))].map(group => <div className="lesson-group" key={group}><h3>{group}</h3>{lessons.map((item, i) => item.group === group && <a key={item.id} href={`#tutorial/${item.id}`} aria-current={item.id === id ? 'page' : undefined}><span className="lesson-marker">{completed.includes(item.id) ? <Check size={15} aria-label="Completada" /> : String(i + 1).padStart(2, '0')}</span><span>{item.category}</span></a>)}</div>)}</nav></details>
        {resetPending ? <div className="reset-confirm"><p>¿Borrar tu avance del tutorial?</p><button onClick={() => { saveProgress([]); setResetPending(false); setChoice(null); setFeedback(false); }}>Sí, reiniciar</button><button onClick={() => setResetPending(false)}>Cancelar</button></div> : <button className="reset-progress" onClick={() => setResetPending(true)} disabled={!completed.length}><RotateCcw size={14} /> Reiniciar avance</button>}
      </aside>
      <article className="lesson-content"><span className="eyebrow dark">LECCIÓN {index + 1} DE {lessons.length} · {lesson.category}</span><h2 id="lesson-title" tabIndex="-1">{lesson.title}</h2><div className="lesson-goal"><strong>Al terminar podrás</strong><span>{lesson.goal}</span></div><p className="lesson-intro">{lesson.intro}</p>{lesson.analogy && <p className="lesson-analogy"><strong>Imagínalo así</strong>{lesson.analogy}</p>}<ul className="lesson-points">{lesson.points.map(point => <li key={point}>{point}</li>)}</ul>
        <details className="symbol-reference"><summary>¿Qué significa este símbolo o palabra?</summary><dl>{glossary.map(([symbol, meaning]) => <div key={symbol}><dt>{symbol}</dt><dd>{meaning}</dd></div>)}</dl></details>
        <h3 className="example-section-title">Un programa completo para leer</h3><p className="example-instruction">Puedes copiarlo tal cual a un archivo .mix. La explicación de abajo desarma sus partes.</p>
        <div className="code-card lesson-code"><div className="code-toolbar"><span>{id}.mix</span><button onClick={copy}><Copy size={15} /> Copiar</button></div><pre tabIndex="0" aria-label={`Ejemplo de ${lesson.category}`}><code><Highlight text={lesson.code} /></code></pre><div className="code-footer"><button onClick={download}><Download size={15} /> Descargar .mix</button><button className="try-code" onClick={() => onTry(lesson)}><Play size={14} /> Probar código</button></div></div>
        {lesson.input && <div className="input-guide"><strong>Entrada para este ejemplo</strong><code>{lesson.input}</code><span>Escríbela cuando escuchar solicite un valor.</span></div>}
        <section className="guided-reading" aria-labelledby="reading-title"><span className="eyebrow dark">LECTURA GUIADA · NO ES UNA EJECUCIÓN</span><h3 id="reading-title">Vamos a leerlo por partes</h3><p>Avanza a tu ritmo. Cada paso explica un fragmento del ejemplo.</p><div className="reading-tabs" role="group" aria-label="Pasos de lectura">{lesson.steps.map((item, i) => <button key={i} aria-pressed={i === readingStep} aria-label={`Leer paso ${i + 1}`} onClick={() => setReadingStep(i)}>{i + 1}</button>)}</div><div className="reading-detail" aria-live="polite"><span>Paso {readingStep + 1} de {lesson.steps.length}</span><pre>{lesson.steps[readingStep].fragment}</pre><p>{lesson.steps[readingStep].text}</p></div><div className="reading-controls"><button disabled={readingStep === 0} onClick={() => setReadingStep(readingStep - 1)}><ChevronLeft size={15} /> Paso anterior</button><button disabled={readingStep === lesson.steps.length - 1} onClick={() => setReadingStep(readingStep + 1)}>Siguiente paso <ChevronRight size={15} /></button></div></section>
        <details className="expected-output" key={`output-${id}`}><summary>¿Qué debería aparecer en consola?</summary><pre>{lesson.output}</pre><p>{lesson.explanation}</p><p className="reference-note">Salida de referencia de sonar, no una ejecución en el navegador. El intérprete también muestra mensajes de diagnóstico.</p></details>
        <aside className="common-mistake"><strong>Un error común que puedes evitar</strong><p>{lesson.pitfall}</p></aside>
        {lesson.errorExample && <div className="error-explainer"><strong>Ejemplo incorrecto · solo para explicar el error</strong><pre>{lesson.errorExample.code}</pre><p>Si lo colocas en la línea 2 de una partitura:</p><pre>{lesson.errorExample.message}</pre><p>{lesson.errorExample.fix}</p></div>}
        <section className="mini-practice" aria-labelledby="practice-title"><span className="eyebrow dark">AHORA TÚ</span><h3 id="practice-title">Haz un cambio pequeño</h3><p>{lesson.practice}</p><p className="practice-help">Primero predice el resultado. Puedes copiar o descargar el programa y modificarlo en el editor web con Probar código. El programa se ejecuta con tu intérprete Java local.</p><button className="reveal-solution" aria-expanded={showSolution} aria-controls="practice-solution" onClick={() => setShowSolution(!showSolution)}>{showSolution ? 'Ocultar explicación' : 'Ver una solución explicada'}</button>{showSolution && <pre id="practice-solution">{lesson.solution}</pre>}</section>
        <section className="knowledge-check" aria-labelledby="question-title"><span className="eyebrow dark">PONLO EN PRÁCTICA</span><h3 id="question-title">{lesson.question}</h3><fieldset><legend className="sr-only">Selecciona una respuesta</legend>{lesson.options.map((option, i) => <label key={option} className={choice === i ? 'selected' : ''}><input type="radio" name={`answer-${id}`} value={i} checked={choice === i} onChange={() => { setChoice(i); setFeedback(false); }} /><span>{option}</span></label>)}</fieldset><button className="button check-answer" disabled={choice === null} onClick={verify}>Comprobar respuesta</button>{feedback && <div role="status" className={`answer-feedback ${choice === lesson.answer ? 'correct' : 'retry'}`}><strong>{choice === lesson.answer ? '¡Correcto! Lección completada.' : 'Inténtalo otra vez.'}</strong><p>{lesson.feedback}</p></div>}</section>
        <p className="lesson-notice" role="status">{notice}</p><div className="lesson-pagination">{index > 0 ? <button onClick={() => navigate(lessons[index - 1].id)}><ChevronLeft size={17} /> Anterior</button> : <a href="#inicio">Volver al inicio</a>}{index < lessons.length - 1 ? <button onClick={() => navigate(lessons[index + 1].id)}>Siguiente lección <ChevronRight size={17} /></button> : <button onClick={() => onTry(lesson)}><Play size={16} /> Preparar mi ejemplo</button>}</div>
      </article>
    </div>
  </div>;
}
