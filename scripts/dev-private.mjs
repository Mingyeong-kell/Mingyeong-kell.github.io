// Starts the dev server with private/draft entries from src/data/private/ included.
// Works on macOS, Linux and Windows. Never used for production builds.
import { spawn } from 'node:child_process';

const child = spawn('npx', ['astro', 'dev', ...process.argv.slice(2)], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
  env: { ...process.env, INCLUDE_PRIVATE: 'true' },
});
child.on('exit', (code) => process.exit(code ?? 0));
