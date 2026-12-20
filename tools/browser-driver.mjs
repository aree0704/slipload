// Drives the headless browser over the DevTools protocol with Node's standard library only:
// starts the static server and the browser as child processes, opens a page, evaluates
// expressions, waits for a condition and captures JPEG screenshots. Always call close().

import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BROWSER =
  process.env.SHOT_BROWSER ||
  '/home/aree/.cache/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-linux64/chrome-headless-shell';

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForJson(url, tries) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.json();
    } catch {
      // not up yet
    }
    await sleep(200);
  }
  throw new Error(`no answer from ${url}`);
}

export async function startSession(options) {
  const opts = Object.assign({ port: 8137, debugPort: 9337, width: 1280, height: 720 }, options || {});
  const profile = mkdtempSync(join(tmpdir(), 'pp-shot-'));
  const server = spawn(process.execPath, ['serve.ts', '--port', String(opts.port)], { cwd: ROOT, stdio: 'ignore' });
  const browser = spawn(
    BROWSER,
    [
      '--no-sandbox',
      '--enable-unsafe-swiftshader',
      `--window-size=${opts.width},${opts.height}`,
      `--remote-debugging-port=${opts.debugPort}`,
      `--user-data-dir=${profile}`,
      '--hide-scrollbars',
      '--mute-audio',
      'about:blank',
    ],
    { stdio: 'ignore' },
  );
  const messages = [];
  let socket = null;
  let nextId = 1;
  const pending = new Map();

  async function connect() {
    const targets = await waitForJson(`http://127.0.0.1:${opts.debugPort}/json/list`, 60);
    const page = targets.find((t) => t.type === 'page');
    socket = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      socket.addEventListener('open', resolve);
      socket.addEventListener('error', reject);
    });
    socket.addEventListener('message', (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method === 'Runtime.consoleAPICalled') {
        const text = msg.params.args.map((a) => a.value ?? a.description ?? '').join(' ');
        messages.push({ type: msg.params.type, text });
      } else if (msg.method === 'Runtime.exceptionThrown') {
        const d = msg.params.exceptionDetails;
        messages.push({ type: 'exception', text: `${d.text} ${d.exception?.description ?? ''} @${d.url ?? ''}:${d.lineNumber}` });
      } else if (msg.method === 'Log.entryAdded') {
        messages.push({ type: `log-${msg.params.entry.level}`, text: `${msg.params.entry.text} ${msg.params.entry.url ?? ''}` });
      }
    });
    await send('Runtime.enable');
    await send('Page.enable');
    await send('Log.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: opts.width, height: opts.height, deviceScaleFactor: 1, mobile: false });
  }

  function send(method, params) {
    const id = nextId++;
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params: params || {} }));
    });
  }

  async function evaluate(expression) {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    return result.result.value;
  }

  // Wait until the static server answers before the first navigation.
  for (let i = 0; i < 50; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${opts.port}/index.html`);
      if (res.ok) break;
    } catch {
      // server still starting
    }
    await sleep(100);
  }
  await connect();

  return {
    messages,
    baseUrl: `http://127.0.0.1:${opts.port}/`,
    send,
    evaluate,
    async open(query) {
      messages.length = 0;
      await send('Page.navigate', { url: `http://127.0.0.1:${opts.port}/index.html${query || ''}` });
    },
    // Polls an expression until it is truthy; rejects after the timeout.
    async waitFor(expression, timeoutMs) {
      const end = Date.now() + (timeoutMs || 120000);
      while (Date.now() < end) {
        try {
          if (await evaluate(expression)) return true;
        } catch {
          // page still loading
        }
        await sleep(250);
      }
      throw new Error(`timed out waiting for ${expression}`);
    },
    async screenshot(quality) {
      const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: quality ?? 86 });
      return Buffer.from(shot.data, 'base64');
    },
    errors() {
      return messages.filter((m) => m.type === 'error' || m.type === 'exception' || m.type === 'log-error');
    },
    async close() {
      try {
        socket?.close();
      } catch {
        // already closed
      }
      browser.kill('SIGKILL');
      server.kill('SIGKILL');
      await sleep(150);
      try {
        rmSync(profile, { recursive: true, force: true });
      } catch {
        // profile still locked; the OS temp cleaner takes it
      }
    },
  };
}

export { sleep };
