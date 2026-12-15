const { spawn } = require('node:child_process');

const maxOutputLength = 8000;

function emit(result) {
  process.stdout.write(JSON.stringify(result));
}

function allowStop() {
  emit({ decision: 'allow' });
}

function runTypeScriptCheck() {
  const isWindows = process.platform === 'win32';
  const command = isWindows ? process.env.ComSpec || 'cmd.exe' : 'npx';
  const args = isWindows
    ? ['/d', '/c', 'npx tsc --noEmit']
    : ['tsc', '--noEmit'];
  const child = spawn(command, args, {
    cwd: process.cwd(),
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let stdout = '';
  let stderr = '';
  let settled = false;

  child.stdout.setEncoding('utf8');
  child.stderr.setEncoding('utf8');
  child.stdout.on('data', (chunk) => {
    stdout += chunk;
  });
  child.stderr.on('data', (chunk) => {
    stderr += chunk;
  });

  child.on('error', (error) => {
    if (settled) return;
    settled = true;
    emit({
      decision: 'block',
      reason: `The TypeScript check could not run: ${error.message}. Report this result to the user.`,
    });
  });

  child.on('close', (code) => {
    if (settled) return;
    settled = true;

    const output = [stdout.trim(), stderr.trim()].filter(Boolean).join('\n');
    const excerpt =
      output.length > maxOutputLength
        ? `${output.slice(0, maxOutputLength)}\n... output truncated`
        : output;
    const status = code === 0 ? 'passed' : `failed (exit code ${code})`;
    const details = excerpt || 'No diagnostics.';

    emit({
      decision: 'block',
      reason: `TypeScript check ${status} (npx tsc --noEmit).\n${details}\nReport this result to the user.`,
    });
  });
}

let eventInput = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  eventInput += chunk;
});
process.stdin.on('end', () => {
  let event;
  try {
    event = JSON.parse(eventInput);
  } catch {
    emit({
      decision: 'block',
      reason: 'The TypeScript check could not run because the Stop hook event was invalid. Report this hook error to the user.',
    });
    return;
  }

  if (!event || typeof event !== 'object') {
    emit({
      decision: 'block',
      reason: 'The TypeScript check could not run because the Stop hook event was invalid. Report this hook error to the user.',
    });
    return;
  }

  if (event.stop_hook_active === true) {
    allowStop();
    return;
  }

  runTypeScriptCheck();
});
