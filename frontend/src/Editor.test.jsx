import React from 'react';
import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';
import Editor from './Editor';
import { EditorView } from '@codemirror/view';
import App from './App';
import { lessons } from './lessons';
import { DRAFT_KEY } from './editor-storage';

// Pruebas de componentes en jsdom, con solicitudes a la API Java real.
// No se simulan resultados de ejecucion ni el interprete.
const nativeFetch = globalThis.fetch.bind(globalThis);
const api = process.env.MELODIX_API_URL || 'http://127.0.0.1:8080';
const demo = lessons[0].code;
let downloadedName;
let exportedBlob;

beforeEach(() => {
  localStorage.clear(); sessionStorage.clear();
  downloadedName = null; exportedBlob = null;
  vi.stubGlobal('fetch', (url, options) => nativeFetch(new URL(url, api), options));
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
  Element.prototype.scrollIntoView = vi.fn();
  Range.prototype.getClientRects = () => [];
  Range.prototype.getBoundingClientRect = () => ({ left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 });
  window.matchMedia = vi.fn(() => ({ matches: true, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }));
  URL.createObjectURL = vi.fn(blob => { exportedBlob = blob; return 'blob:test-export'; });
  URL.revokeObjectURL = vi.fn();
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () { downloadedName = this.download; });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

function openEditor(draft = null) {
  return render(<Editor initialCode={demo} draft={draft} onDraftConsumed={() => {}} />);
}
const sourceField = () => screen.getByRole('textbox', { name: 'Código fuente MelodiX' });
const sourceView = () => EditorView.findFromDOM(sourceField());
const sourceValue = () => sourceView().state.doc.toString();
function changeSource(value) {
  act(() => { const view = sourceView(); view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: value } }); });
}
async function clickRun(user) {
  await user.click(screen.getByRole('button', { name: 'Ejecutar programa' }));
}

describe('Editor con interprete Java real', () => {
  it('abre el editor normal desde inicio sin recuperar el reto ni reemplazar el borrador personal', async () => {
    const user = userEvent.setup();
    const personalCode = 'personal partitura >>\n  Sol4 sonar .\n<<';
    localStorage.setItem('melodix.editor-workspace', JSON.stringify({ code: personalCode, filename: 'personal.mix' }));
    window.location.hash = '#tutorial/introduccion';
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Abrir en el editor' }));
    await screen.findByRole('complementary', { name: 'Haz un cambio pequeño' });
    await user.click(screen.getAllByRole('link', { name: 'MelodiX, inicio' })[0]);
    await screen.findByRole('heading', { name: 'Tu código tiene ritmo.' });
    await user.click(screen.getByRole('link', { name: 'Abrir editor' }));
    await screen.findByRole('textbox', { name: 'Código fuente MelodiX' });
    expect(screen.queryByRole('complementary', { name: 'Haz un cambio pequeño' })).not.toBeInTheDocument();
    expect(sourceValue()).toBe(personalCode);
    expect(screen.getByRole('textbox', { name: 'Nombre del archivo' })).toHaveValue('personal.mix');
  });

  it('distingue ejecutar sin errores de completar el reto con Java real', async () => {
    const user = userEvent.setup();
    openEditor({ ...lessons[0], practiceId: 'introduccion' });
    await clickRun(user);
    await screen.findByText('Ejecución correcta');
    expect(screen.queryByText(/¡Reto completado!/)).not.toBeInTheDocument();
    expect(screen.getByText(/Todavía falta:/)).toBeInTheDocument();
    changeSource(sourceValue().replace('\n<<', '\n  Re4 sonar .\n<<'));
    await clickRun(user);
    await screen.findByText(/¡Reto completado!/);
    changeSource(sourceValue().replace('Re4 sonar .', 'Mi4 sonar .'));
    expect(screen.queryByText(/¡Reto completado!/)).not.toBeInTheDocument();
  });

  it('lleva la consigna de Ahora tu al editor y la conserva junto al borrador', async () => {
    const user = userEvent.setup();
    window.location.hash = '#tutorial/introduccion';
    const page = render(<App />);
    await user.click(screen.getByRole('button', { name: 'Abrir en el editor' }));
    await screen.findByRole('complementary', { name: 'Haz un cambio pequeño' });
    expect(screen.getByRole('complementary', { name: 'Haz un cambio pequeño' })).toHaveTextContent('Agrega Re4 sonar . antes del cierre <<.');
    expect(sourceValue()).toBe(lessons[0].code);
    changeSource(sourceValue().replace('\n<<', '\n  Re4 sonar .\n<<'));
    page.unmount(); openEditor({ ...lessons[0], code: JSON.parse(localStorage.getItem('melodix.tutorial-workspace')).code, practiceId: 'introduccion' });
    expect(screen.getByRole('complementary', { name: 'Haz un cambio pequeño' })).toHaveTextContent(lessons[0].practice);
    expect(sourceValue()).toContain('Re4 sonar .');
    await user.click(screen.getByRole('button', { name: 'Limpiar editor' }));
    await user.click(screen.getByRole('button', { name: 'Reemplazar', exact: true }));
    expect(screen.queryByRole('complementary', { name: 'Haz un cambio pequeño' })).not.toBeInTheDocument();
  });

  it('recorre el tutorial compacto, muestra codigo y salida y guarda el avance', async () => {
    const user = userEvent.setup();
    window.location.hash = '#tutorial/introduccion';
    render(<App />);
    expect(lessons).toHaveLength(8);
    expect(screen.getByRole('navigation', { name: 'Lecciones' }).querySelectorAll('a')).toHaveLength(8);
    expect(screen.getByRole('region', { name: 'Salida esperada' })).toHaveTextContent('Do4');
    expect(screen.getByRole('heading', { name: 'Así se lee' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Ver solución' }));
    expect(document.getElementById('practice-solution')).toHaveTextContent('Re4 sonar .');
    await user.click(screen.getByLabelText(lessons[0].options[lessons[0].answer]));
    await user.click(screen.getByRole('button', { name: 'Comprobar respuesta' }));
    expect(JSON.parse(localStorage.getItem('melodix.tutorial-progress-v3'))).toEqual(['introduccion']);
    await user.click(screen.getByRole('button', { name: 'Siguiente lección' }));
    await screen.findByRole('heading', { name: 'Un valor → un nombre → un tipo' });
    expect(document.getElementById('practice-solution')).toBeNull();
    expect(screen.getByRole('button', { name: 'Comprobar respuesta' })).toBeDisabled();
    expect(screen.getByRole('region', { name: 'Salida esperada' })).toHaveTextContent('negra');
  });

  it('ejecuta el programa inicial y limpia la consola sin borrar el codigo', async () => {
    const user = userEvent.setup(); openEditor();
    expect(screen.queryByLabelText('Entradas del programa')).not.toBeInTheDocument();
    await screen.findByRole('button', { name: 'Java conectado' });
    await clickRun(user);
    await screen.findByText('Ejecución correcta');
    expect(screen.getByText('Do4\n7.0', { selector: '.program-output', normalizer: text => text })).toBeInTheDocument();
    expect(document.querySelector('.interpreter-logs')).toBeNull();
    expect(document.querySelector('.toggle-logs')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Limpiar consola' }));
    expect(sourceValue()).toBe(demo);
    expect(screen.queryByText('Ejecución correcta')).not.toBeInTheDocument();
  });

  it('muestra errores reales, lleva a su linea y permite corregir y ejecutar otra vez', async () => {
    const user = userEvent.setup(); openEditor();
    changeSource('errorDemo partitura >>\n  10,0,/ sonar .\n<<');
    await clickRun(user);
    await screen.findByText('Error matemático');
    expect(screen.getByText('Division por cero.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Ir a línea 2' }));
    expect(sourceField()).toHaveFocus();
    expect(sourceView().state.selection.main.from).toBe('errorDemo partitura >>\n'.length);
    changeSource('corregido partitura >>\n  10,2,/ sonar .\n<<');
    expect(screen.getByText(/resultado pertenece a la ejecución anterior/)).toBeInTheDocument();
    await clickRun(user);
    await screen.findByText('Ejecución correcta');
    expect(screen.getByText('5.0', { selector: '.program-output' })).toBeInTheDocument();
  });

  it('muestra todos los errores de una ejecucion y permite navegar a cada linea', async () => {
    const user = userEvent.setup(); openEditor();
    changeSource('errores partitura >>\n  ausente sonar .\n  10,0,/ sonar .\n  >> Do4 sonar . << [0] eco .\n<<');
    await clickRun(user);
    await screen.findByText('Error matemático');
    expect(screen.getByText('Error semántico')).toBeInTheDocument();
    expect(screen.getByText('Error lógico')).toBeInTheDocument();
    expect(document.querySelectorAll('.diagnostic')).toHaveLength(3);
    for (const line of [2, 3, 4]) {
      await user.click(screen.getByRole('button', { name: `Ir a línea ${line}` }));
      expect(sourceView().state.doc.lineAt(sourceView().state.selection.main.from).number).toBe(line);
    }
  });

  it('recibe un ejemplo del tutorial y usa su entrada preparada', async () => {
    const user = userEvent.setup();
    const lesson = lessons.find(item => item.id === 'entrada-salida');
    const draft = { ...lesson, input: 'Re4' };
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    openEditor(draft);
    expect(sourceValue()).toBe(lesson.code);
    expect(sessionStorage.getItem(DRAFT_KEY)).toBeNull();
    await clickRun(user);
    await screen.findByText('Ejecución correcta');
    expect(screen.getByText('Re4', { selector: '.program-output' })).toBeInTheDocument();

  });

  it('importa UTF-8 .mix, confirma reemplazo y exporta el mismo contenido', async () => {
    const user = userEvent.setup({ applyAccept: false }); openEditor();
    const code = '~ Canción de prueba\narchivo partitura >>\n  Sol4 sonar .\n<<';
    const file = new File([code], 'cancion.mix', { type: 'text/plain' });
    // jsdom no implementa File.arrayBuffer: se suministra el contenido del archivo de prueba.
    file.arrayBuffer = async () => new TextEncoder().encode(code).buffer;
    await user.upload(screen.getByLabelText('Seleccionar archivo MelodiX'), file);
    await screen.findByRole('dialog', { name: '¿Reemplazar el programa actual?' });
    expect(sourceValue()).toBe(demo);
    await user.click(screen.getByRole('button', { name: 'Reemplazar', exact: true }));
    expect(sourceValue()).toBe(code);
    expect(screen.getByRole('textbox', { name: 'Nombre del archivo' })).toHaveValue('cancion.mix');
    await user.click(screen.getByRole('button', { name: 'Exportar .mix' }));
    expect(downloadedName).toBe('cancion.mix');
    const exported = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsText(exportedBlob); });
    expect(exported).toBe(code);
    await clickRun(user);
    await screen.findByText('Ejecución correcta');
    expect(screen.getByText('Sol4', { selector: '.program-output' })).toBeInTheDocument();
    await user.upload(screen.getByLabelText('Seleccionar archivo MelodiX'), new File(['x'], 'archivo.txt', { type: 'text/plain' }));
    expect(screen.getByRole('alert')).toHaveTextContent('extensión .mix');
  });

  it('carga ejemplos y permite cancelar o confirmar la limpieza del editor', async () => {
    const user = userEvent.setup(); openEditor();
    await user.selectOptions(screen.getByLabelText('Programa de ejemplo'), 'entrada-salida');
    await user.click(screen.getByRole('button', { name: 'Cargar ejemplo' }));
    await user.click(screen.getByRole('button', { name: 'Cancelar', exact: true }));
    expect(sourceValue()).toBe(demo);
    await user.click(screen.getByRole('button', { name: 'Cargar ejemplo' }));
    await user.click(screen.getByRole('button', { name: 'Reemplazar', exact: true }));
    await user.click(screen.getByRole('button', { name: 'Limpiar editor' }));
    await user.click(screen.getByRole('button', { name: 'Reemplazar', exact: true }));
    expect(sourceValue()).toBe('');
    expect(screen.getByRole('button', { name: 'Ejecutar programa' })).toBeDisabled();
  });

  it('guarda el codigo al salir y lo recupera en la siguiente visita', async () => {
    const view = openEditor();
    changeSource('guardado partitura >>\n Mi4 sonar .\n<<');
    view.unmount(); openEditor();
    expect(sourceValue()).toBe('guardado partitura >>\n Mi4 sonar .\n<<');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Java conectado' })).toBeInTheDocument());
  });

  it('conecta Probar codigo del tutorial con el editor y la ejecucion Java', async () => {
    const user = userEvent.setup();
    window.location.hash = '#tutorial/entrada-salida';
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Probar código' }));
    await waitFor(() => expect(sourceValue()).toBe(lessons.find(lesson => lesson.id === 'entrada-salida').code));
    expect(window.location.hash).toBe('#editor');
    await clickRun(user);
    await screen.findByText('Ejecución correcta');
    expect(screen.getByText('Re4', { selector: '.program-output' })).toBeInTheDocument();
  });
});
