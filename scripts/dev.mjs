import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const isWindows = process.platform === 'win32';

const services = [
  {
    name: 'server',
    cwd: path.join(rootDir, 'server'),
    args: ['run', 'dev'],
  },
  {
    name: 'client',
    cwd: path.join(rootDir, 'client'),
    args: ['run', 'dev', '--', '--host', '127.0.0.1'],
  },
];

const children = [];
let shuttingDown = false;

function prefixOutput(name, stream) {
  let buffer = '';

  stream.on('data', (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      if (line.trim().length > 0) {
        console.log(`[${name}] ${line}`);
      }
    }
  });
}

function stopAll(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;

  for (const child of children) {
    if (!child.killed) {
      child.kill();
    }
  }

  setTimeout(() => process.exit(exitCode), 250);
}

for (const service of services) {
  const command = isWindows ? process.env.ComSpec || 'cmd.exe' : 'npm';
  const args = isWindows ? ['/d', '/s', '/c', 'npm', ...service.args] : service.args;

  const child = spawn(command, args, {
    cwd: service.cwd,
    env: process.env,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  children.push(child);
  prefixOutput(service.name, child.stdout);
  prefixOutput(service.name, child.stderr);

  child.on('exit', (code) => {
    if (!shuttingDown) {
      console.error(`[${service.name}] exited with code ${code ?? 'unknown'}`);
      stopAll(code ?? 1);
    }
  });
}

console.log('Starting Tracking...');
console.log('Open http://127.0.0.1:5173/ in your browser.');
console.log('Press Ctrl+C here to stop both processes.');

process.on('SIGINT', () => stopAll(0));
process.on('SIGTERM', () => stopAll(0));
