// Starts the API (port 5000) and the React website (port 5173) together:  npm run dev
import { spawn } from 'node:child_process';

const procs = [
  ['server', '\x1b[36m'],
  ['client', '\x1b[35m']
].map(([name, color]) => {
  const p = spawn('npm', ['run', 'dev', '--prefix', name], { shell: true, env: process.env });
  const tag = `${color}[${name}]\x1b[0m `;
  const out = (stream) => (data) => stream.write(data.toString().replace(/^(?=.)/gm, tag));
  p.stdout.on('data', out(process.stdout));
  p.stderr.on('data', out(process.stderr));
  p.on('exit', (code) => {
    console.log(`${tag}stopped (code ${code}). Stopping everything.`);
    procs.forEach((q) => q !== p && q.kill());
    process.exit(code ?? 0);
  });
  return p;
});

console.log('\nWebsite: http://localhost:5173   (staff login: http://localhost:5173/Account/Login)\nPress Ctrl+C to stop.\n');
process.on('SIGINT', () => { procs.forEach((p) => p.kill()); process.exit(0); });
