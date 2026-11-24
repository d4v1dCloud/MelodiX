import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Music2, Code2, Layers3, Repeat2, Terminal, Copy, Check, Menu, X, BookOpen, Download, GitBranch } from 'lucide-react';
import './styles.css';
import Tutorial, { DRAFT_KEY } from './Tutorial';
import './tutorial.css';

export const example = `~ Tu primera composición
inicio partitura >>
  Do4 -> tono : nota .
  [Do4|Mi4|Sol4] -> frase : melodia .
  3 -> vueltas : compas .

  >>
    frase sonar .
  << [vueltas] eco .
<<`;

const features = [
  { icon: Music2, tag: 'UN LENGUAJE CON IDENTIDAD', title: 'Piensa en partituras.', text: 'Organiza tus programas en partituras y trabaja con notas, ritmos, melodías y compases. La música es el vocabulario; la lógica la escribes tú.' },
  { icon: GitBranch, tag: 'LÓGICA QUE ENCUENTRA SU RITMO', title: 'Decide. Repite. Crea.', text: 'Elige entre verso, puente y estribillo con una comparación. Usa eco para repetir un bloque y construir programas paso a paso.' },
  { icon: Terminal, tag: 'UNA BASE REAL', title: 'Del texto a la ejecución.', text: 'Un intérprete en Java con ANTLR4 analiza la sintaxis y ejecuta tus instrucciones. Los errores incluyen su tipo, su causa y la línea donde ocurrieron.' },
];

function Logo({ small = false }) {
  return <a className={`brand ${small ? 'small' : ''}`} href="#inicio" aria-label="MelodiX, inicio"><span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M9 28V12l11 11 11-11v16" /></svg></span><span>Melodi<span className="brand-x">X</span><span className="brand-dot">.</span></span></a>;
}

function Highlight({ text }) {
  const pattern = /(~[^\n]*|\b(?:partitura|nota|ritmo|melodia|compas|sonar|escuchar|eco|verso|puente|estribillo|acorde)\b|\b(?:Do|Re|Mi|Fa|Sol|La|Si)[#b]?[0-8]\b|\b\d+\b|->|>>|<<)/g;
  return text.split('\n').map((line, index) => <div className="code-line" key={index}><span className="line-number" aria-hidden="true">{index + 1}</span><span>{line.split(pattern).map((part, i) => <span key={i} className={part.startsWith('~') ? 'comment' : /^(Do|Re|Mi|Fa|Sol|La|Si)[#b]?[0-8]$/.test(part) ? 'note' : /^\d+$/.test(part) ? 'number' : /^(->|>>|<<)$/.test(part) ? 'operator' : /^(partitura|nota|ritmo|melodia|compas|sonar|escuchar|eco|verso|puente|estribillo|acorde)$/.test(part) ? 'keyword' : ''}>{part}</span>)}</span></div>);
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState('');
  const [isTutorial, setIsTutorial] = useState(() => location.hash.startsWith('#tutorial'));
  const [draft, setDraft] = useState(() => { try { return JSON.parse(sessionStorage.getItem(DRAFT_KEY) || 'null'); } catch { return null; } });
  const [draftNotice, setDraftNotice] = useState('');
  const dialog = useRef(null);
  const copyTimer = useRef(null);
  useEffect(() => () => clearTimeout(copyTimer.current), []);
  useEffect(() => {
    const syncRoute = () => {
      const route = location.hash.slice(1);
      setIsTutorial(route === 'tutorial' || route.startsWith('tutorial/'));
      setMenuOpen(false);
      if (route === 'editor') {
        setMenuOpen(false);
        if (!dialog.current.open) dialog.current.showModal();
      } else if (dialog.current.open) dialog.current.close();
    };
    syncRoute();
    window.addEventListener('hashchange', syncRoute);
    return () => window.removeEventListener('hashchange', syncRoute);
  }, []);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(example);
      setCopied(true); setCopyError('');
      clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2200);
    } catch { setCopyError('No se pudo copiar. Puedes seleccionar el código o descargar el archivo.'); }
  }
  function downloadExample() {
    const url = URL.createObjectURL(new Blob([example + '\n'], { type: 'text/plain;charset=utf-8' }));
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'primera-composicion.mix'; anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function closeModule() { dialog.current.close(); if (location.hash === '#editor') { const target = draft ? '#tutorial/' + draft.id : '#inicio'; history.replaceState(null, '', target); setIsTutorial(Boolean(draft)); } }
  function prepareExample(lesson) {
    const nextDraft = { id: lesson.id, code: lesson.code, input: lesson.input || '', title: lesson.title };
    setDraft(nextDraft);
    try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(nextDraft)); setDraftNotice('Ejemplo guardado en esta pestaña para el módulo 3.'); }
    catch { setDraftNotice('Ejemplo preparado durante esta visita; el navegador no permitió guardarlo.'); }
    location.hash = 'editor';
  }

  return <>
    <a className="skip-link" href="#contenido">Saltar al contenido</a>
    <header className="header" id="inicio"><div className="container nav-wrap">
      <Logo />
      <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="navigation" aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}>{menuOpen ? <X /> : <Menu />}</button>
      <nav id="navigation" aria-label="Navegación principal" className={menuOpen ? 'open' : ''}>
        <a href="#lenguaje" onClick={() => setMenuOpen(false)}>El lenguaje</a>
        <a href="#ejemplo" onClick={() => setMenuOpen(false)}>Código de ejemplo</a>
        <a href="#tutorial">Tutorial</a>
        <a className="nav-editor" href="#editor"><Code2 size={17} /> Abrir editor</a>
      </nav>
    </div></header>

    <main id="contenido">
      {isTutorial ? <Tutorial Highlight={Highlight} onTry={prepareExample} /> : <>
      <section className="hero"><div className="container hero-grid">
        <div className="hero-copy"><span className="eyebrow"><span className="tiny-wave" aria-hidden="true">▂▅▃▇▂</span> PROGRAMACIÓN CON ACENTO MUSICAL</span>
          <h1>Tu código<br />tiene <span>ritmo.</span></h1>
          <p>Una forma distinta de aprender a programar.<br className="desktop-break" /> Escribe partituras, conecta ideas y dale estructura a tu próxima composición con MelodiX.</p>
          <div className="hero-actions"><a className="button primary" href="#tutorial"><BookOpen size={18} /> Conoce el lenguaje</a><a className="button secondary" href="#ejemplo"><Code2 size={18} /> Mira el código</a></div>
          <div className="hero-footnote"><span>.mix</span> Tu primera composición empieza con una idea.</div>
        </div>
        <div className="hero-art" aria-label="Vista previa de una partitura de MelodiX">
          <div className="orbit orbit-one" /><div className="orbit orbit-two" />
          <div className="floating-note note-top" aria-hidden="true">♪</div><div className="floating-note note-bottom" aria-hidden="true">♬</div>
          <div className="mini-card"><div className="mini-title"><span className="file-icon"><Music2 size={16} /></span> mi-primera-idea.mix<span className="file-label">MELODIX</span></div>
            <pre><code><Highlight text={'inicio partitura >>\n  Do4 -> tono : nota .\n  tono sonar .\n<<'} /></code></pre>
            <div className="mini-card-bottom"><span>Una nota. Tu primera instrucción.</span><span aria-hidden="true">♪</span></div>
          </div>
          <div className="chord-card"><span className="chord-icon"><Layers3 size={20} /></span><div><strong>Ideas en armonía</strong><span>Notas · lógica · posibilidades</span></div></div>
        </div>
      </div></section>

      <section className="language-strip" aria-label="Elementos del lenguaje"><div className="container strip-inner"><span>UN MISMO LENGUAJE.<br /><strong>OTRA FORMA DE PENSAR.</strong></span><div><Music2 /> notas</div><div><span className="strip-symbol" aria-hidden="true">≋</span> ritmos</div><div><Layers3 /> melodías</div><div><Repeat2 /> compases</div></div></section>

      <section className="features section container" id="lenguaje"><div className="section-heading"><div><span className="eyebrow dark">EL LENGUAJE</span><h2>La lógica se aprende.<br /><span>El estilo lo pones tú.</span></h2></div><p>MelodiX es un lenguaje educativo inspirado en la música, creado para explorar los fundamentos de la programación con un vocabulario propio.</p></div>
        <div className="feature-grid">{features.map(({ icon: Icon, tag, title, text }) => <article className="feature" key={title}><span className="feature-icon"><Icon size={25} strokeWidth={1.6} /></span><span className="feature-tag">{tag}</span><h3>{title}</h3><p>{text}</p></article>)}</div>
      </section>

      <section className="example-section" id="ejemplo"><div className="container example-grid"><div className="example-copy"><span className="eyebrow dark">ASÍ SE ESCRIBE MELODIX</span><h2>Tu primera<br />composición.</h2><p>Un pequeño programa, varias ideas: declara una nota, reúne una melodía y repite una instrucción con <code>eco</code>.</p><ul><li><span>01</span><div><strong>Abre una partitura</strong><p>El punto de partida de tu programa.</p></div></li><li><span>02</span><div><strong>Dale un valor a tus ideas</strong><p>Usa notas y melodías como datos.</p></div></li><li><span>03</span><div><strong>Repite con intención</strong><p>El bloque se ejecuta tres veces.</p></div></li></ul><p className="example-note"><Music2 size={16} /> En la versión actual, <code>sonar</code> muestra texto en consola.</p></div>
        <div className="code-card"><div className="code-toolbar"><span><span className="window-dots" aria-hidden="true"><i /><i /><i /></span><span>primera-composicion.mix</span></span><button onClick={copyCode} aria-label="Copiar código de ejemplo">{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? 'Copiado' : 'Copiar'}</button></div><pre tabIndex="0" aria-label="Código de ejemplo en MelodiX"><code><Highlight text={example} /></code></pre><div className="code-footer"><span>MelodiX <span className="separator">/</span> Ejemplo de sintaxis</span><button onClick={downloadExample}><Download size={15} /> Descargar .mix</button></div><span className="sr-only" role="status">{copied ? 'Código copiado al portapapeles.' : copyError}</span>{copyError && <p className="copy-error">{copyError}</p>}</div>
      </div></section>

      <section className="container explore-section"><div className="explore-banner"><div><span className="eyebrow">EL SIGUIENTE COMPÁS</span><h2>De la curiosidad<br />a tu primera partitura.</h2><p>Descubre la sintaxis y prepara tus propias ideas en MelodiX.</p></div><div className="explore-actions"><a className="button primary" href="#tutorial"><BookOpen size={18} /> Explorar tutorial</a><a className="button secondary" href="#editor"><Code2 size={18} /> Ir al editor</a><span>Tutorial disponible · Editor próximamente.</span></div><span className="banner-note" aria-hidden="true">𝄞</span></div></section>
      </>}
    </main>
    <footer className="container footer"><Logo small /><p>Un lenguaje para aprender. Una idea para componer.</p><a href="#inicio">Volver al inicio</a><span className="footer-bottom">Proyecto académico · Lenguajes y Autómatas II <span>Hecho con lógica y un poco de ritmo.</span></span></footer>

    <dialog ref={dialog} className="module-dialog editor-handoff" aria-labelledby="module-title" onCancel={closeModule} onClick={e => { if (e.target === dialog.current) closeModule(); }}><button className="dialog-close" onClick={closeModule} aria-label="Cerrar"><X /></button><span className="feature-icon"><Code2 /></span><span className="eyebrow dark">PRÓXIMAMENTE · MÓDULO 3</span><h2 id="module-title">{draft ? 'Tu ejemplo está preparado.' : 'Tu espacio para crear.'}</h2><p>La ejecución con Java se incorporará en el módulo 3. El botón Probar código del tutorial prepara el programa completo para ese editor; todavía no lo ejecuta.</p>{draft && <><p className="handoff-notice" role="status">{draftNotice || 'Ejemplo recuperado de esta pestaña.'}</p><label className="draft-label" htmlFor="prepared-code">{draft.title}</label><textarea id="prepared-code" readOnly value={draft.code} spellCheck="false" />{draft.input && <p>Entrada sugerida para escuchar: <code>{draft.input}</code></p>}</>}<button className="button dialog-button" onClick={() => { closeModule(); location.hash = draft ? 'tutorial/' + draft.id : 'tutorial'; }}>Volver al tutorial</button></dialog>
  </>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
