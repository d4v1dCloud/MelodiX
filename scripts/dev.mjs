import { spawn } from 'node:child_process';
import { readFile, access } from 'node:fs/promises';
import { createServer } from 'node:net';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const frontend = join(root, 'frontend');
const windows = process.platform === 'win32';
const children = new Set();
let stopping = false;

async function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  if (children.size) console.log('\nDeteniendo los procesos de MelodiX...');
  await Promise.all([...children].map(child => new Promise(resolve => {
    if (child.exitCode !== null || !child.pid) return resolve();
    if (windows) {
      // Solo termina los procesos iniciados por este comando y sus hijos.
      const killer = spawn('taskkill', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' });
      killer.once('error', resolve); killer.once('close', resolve);
    } else {
      try { process.kill(-child.pid, 'SIGTERM'); } catch { /* Ya finalizo. */ }
      child.once('close', resolve);
      const timer = setTimeout(() => { try { process.kill(-child.pid, 'SIGKILL'); } catch {} resolve(); }, 2000);
      timer.unref();
    }
  })));
  process.exit(code);
}
process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));

function start(command, args, name, cwd = root, persistent = false) {
  const child = spawn(command, args, { cwd, stdio: 'inherit', windowsHide: true, detached: !windows });
  children.add(child);
  child.once('close', code => {
    children.delete(child);
    if (persistent && !stopping) {
      console.error(`${name} termino. Se cerraran ambos servidores.`);
      stop(code || 1);
    }
  });
  child.once('error', error => {
    console.error(`No se pudo iniciar ${name}: ${error.message}`);
    stop(1);
  });
  return child;
}

async function run(command, args, name, cwd = root) {
  const child = start(command, args, name, cwd);
  await new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('close', code => code === 0 ? resolve() : reject(new Error(`${name} termino con codigo ${code}.`)));
  });
}

function freePort(port) {
  return new Promise((resolve, reject) => {
    const probe = createServer();
    probe.once('error', error => reject(new Error(error.code === 'EADDRINUSE'
      ? `El puerto ${port} ya esta ocupado. Deten el servidor anterior con Ctrl + C antes de usar npm run dev.`
      : `No se pudo comprobar el puerto ${port}: ${error.message}`)));
    probe.listen(port, '127.0.0.1', () => probe.close(resolve));
  });
}

async function dependenciesReady() {
  try {
    const pkg = JSON.parse(await readFile(join(frontend, 'package.json'), 'utf8'));
    const lock = JSON.parse(await readFile(join(frontend, 'package-lock.json'), 'utf8'));
    for (const name of Object.keys({ ...pkg.dependencies, ...pkg.devDependencies })) {
      const installed = JSON.parse(await readFile(join(frontend, 'node_modules', name, 'package.json'), 'utf8'));
      if (installed.version !== lock.packages[`node_modules/${name}`]?.version) return false;
    }
    await access(join(frontend, 'node_modules', 'vite', 'bin', 'vite.js'));
    return true;
  } catch { return false; }
}

async function main() {
  await Promise.all([freePort(8080), freePort(5173)]);
  if (!await dependenciesReady()) {
    console.log('Instalando dependencias del frontend...');
    const npm = process.env.npm_execpath || join(dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js');
    await run(process.execPath, [npm, 'ci'], 'Instalacion npm', frontend);
  }
  console.log('Compilando el interprete Java...');
  if (windows) await run('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', join(root, 'scripts', 'start-backend.ps1'), '-BuildOnly'], 'Compilacion Java');
  else await run('mvn', ['-B', '-q', 'package'], 'Compilacion Java');

  console.log('Iniciando la API Java...');
  start('java', ['-Dfile.encoding=UTF-8', '-jar', join(root, 'target', 'melodix-1.0-SNAPSHOT.jar')], 'API Java', root, true);
  let ready = false;
  for (let attempt = 0; attempt < 60 && !stopping; attempt++) {
    try {
      const response = await fetch('http://127.0.0.1:8080/api/health', { signal: AbortSignal.timeout(1000) });
      if (response.ok && (await response.json()).status === 'ok') { ready = true; break; }
    } catch { /* Espera el arranque antes de permitir solicitudes de Vite. */ }
    await delay(250);
  }
  if (!ready) throw new Error('La API Java no respondio. Revisa el mensaje de Java anterior.');
  console.log('\nJava listo. Iniciando React. Usa Ctrl + C para detener ambos.\n');
  start(process.execPath, [join(frontend, 'node_modules', 'vite', 'bin', 'vite.js'), '--host', '127.0.0.1', '--port', '5173', '--strictPort', '--clearScreen', 'false'], 'React / Vite', frontend, true);
}

main().catch(error => { console.error(`\n${error.message}`); stop(1); });
