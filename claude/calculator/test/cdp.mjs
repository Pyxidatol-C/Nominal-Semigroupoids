// cdp.mjs — a small Chrome DevTools Protocol driver (node 24: global WebSocket and fetch; no npm).
//   const b = await launch({ dir });           headless Chrome on a free port (its own user-data dir)
//   const s = await serve(distDir);            a static node:http server (a file:// page may not start Blob workers)
//   const p = await b.newPage();               one tab; p.errors collects exceptions and console errors
//   await p.viewport(400, 900); await p.colorScheme('dark'); await p.init(js); await p.goto(url);
//   await p.eval(expr); await p.waitFor(expr, ms); await p.click(sel); await p.mouseClick(sel); await p.key('ArrowRight');
//   await p.theme('dark' | 'light' | null); await p.overflow(); await p.screenshot(file, { full: true });
//   await b.close();  s.close();               kills only the Chrome process this driver started
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, extname, dirname } from 'node:path';

export const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

class Conn {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.pending = new Map(); this.listeners = [];
    ws.addEventListener('message', e => {
      const m = JSON.parse(typeof e.data === 'string' ? e.data : Buffer.from(e.data).toString());
      if (m.id !== undefined && this.pending.has(m.id)) {
        const { res, rej, method } = this.pending.get(m.id); this.pending.delete(m.id);
        if (m.error) rej(new Error(method + ': ' + m.error.message)); else res(m.result);
      } else if (m.method) for (const l of this.listeners) l(m);
    });
  }
  static open(url) {
    return new Promise((res, rej) => { const ws = new WebSocket(url); ws.addEventListener('open', () => res(new Conn(ws))); ws.addEventListener('error', e => rej(new Error('websocket: ' + (e.message || 'error')))); });
  }
  send(method, params = {}, sessionId) {
    const id = ++this.id;
    const msg = { id, method, params }; if (sessionId) msg.sessionId = sessionId;
    return new Promise((res, rej) => { this.pending.set(id, { res, rej, method }); this.ws.send(JSON.stringify(msg)); });
  }
  on(f) { this.listeners.push(f); }
  close() { try { this.ws.close(); } catch (e) { /* closed */ } }
}

export async function launch({ dir, args = [] } = {}) {
  if (!dir) throw new Error('launch: give a user-data dir');
  mkdirSync(dir, { recursive: true });
  const proc = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + dir, '--no-first-run', '--no-default-browser-check',
    '--disable-background-networking', '--disable-extensions', '--disable-sync', '--metrics-recording-only', '--mute-audio', ...args, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((res, rej) => {
    let buf = '';
    const to = setTimeout(() => rej(new Error('Chrome did not report its DevTools port')), 30000);
    proc.stderr.on('data', d => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) { clearTimeout(to); res(m[1]); } });
    proc.on('exit', c => { clearTimeout(to); rej(new Error('Chrome exited with ' + c + ': ' + buf.slice(-400))); });
  });
  const conn = await Conn.open(wsUrl);
  const b = new Browser(proc, conn);
  const kill = () => { try { process.kill(proc.pid); } catch (e) { /* gone */ } };
  process.on('exit', kill);
  return b;
}

class Browser {
  constructor(proc, conn) { this.proc = proc; this.conn = conn; this.pid = proc.pid; }
  async newPage() {
    const { targetId } = await this.conn.send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await this.conn.send('Target.attachToTarget', { targetId, flatten: true });
    const p = new Page(this.conn, sessionId, targetId);
    await p.enable();
    return p;
  }
  async close() {
    try { await Promise.race([this.conn.send('Browser.close'), new Promise(r => setTimeout(r, 2000))]); } catch (e) { /* closing */ }
    this.conn.close();
    await new Promise(r => setTimeout(r, 300));
    try { process.kill(this.pid, 0); process.kill(this.pid); } catch (e) { /* exited */ }
  }
}

// network failures of the Google Fonts stylesheet are not page errors (the sandbox may be offline)
const IGNORE = [/favicon\.ico/, /fonts\.(googleapis|gstatic)\.com/, /net::ERR_(INTERNET_DISCONNECTED|NAME_NOT_RESOLVED|CONNECTION_REFUSED|PROXY|ADDRESS_UNREACHABLE)/];

class Page {
  constructor(conn, sessionId, targetId) {
    this.conn = conn; this.sid = sessionId; this.targetId = targetId; this.errors = []; this.console = []; this.loadWaiters = [];
    conn.on(m => {
      if (m.sessionId !== this.sid) return;
      if (m.method === 'Runtime.exceptionThrown') { const d = m.params.exceptionDetails; this.errors.push('exception: ' + ((d.exception && d.exception.description) || d.text) + ' @' + (d.url || '') + ':' + d.lineNumber); }
      else if (m.method === 'Runtime.consoleAPICalled') {
        const text = m.params.args.map(a => a.value !== undefined ? a.value : a.description).join(' ');
        this.console.push(m.params.type + ': ' + text);
        if (m.params.type === 'error' || m.params.type === 'assert') this.errors.push('console.' + m.params.type + ': ' + text);
      } else if (m.method === 'Log.entryAdded') {
        const e = m.params.entry;
        if (e.level === 'error' && !IGNORE.some(re => re.test((e.url || '') + ' ' + e.text))) this.errors.push('log: ' + e.text + (e.url ? ' @' + e.url : ''));
      } else if (m.method === 'Page.loadEventFired') { const w = this.loadWaiters; this.loadWaiters = []; w.forEach(f => f()); }
    });
  }
  send(method, params) { return this.conn.send(method, params, this.sid); }
  async enable() { await this.send('Page.enable'); await this.send('Runtime.enable'); await this.send('Log.enable'); }
  viewport(width, height) { this.w = width; this.h = height; return this.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false }); }
  colorScheme(v) { return this.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: v || '' }] }); }
  init(source) { return this.send('Page.addScriptToEvaluateOnNewDocument', { source }); }
  async goto(url, timeout = 20000) {
    const loaded = new Promise((res, rej) => { this.loadWaiters.push(res); setTimeout(() => rej(new Error('load timeout: ' + url)), timeout); });
    await this.send('Page.navigate', { url });
    await loaded;
  }
  async reload(timeout = 20000) {
    const loaded = new Promise((res, rej) => { this.loadWaiters.push(res); setTimeout(() => rej(new Error('reload timeout')), timeout); });
    await this.send('Page.reload', { ignoreCache: true });
    await loaded;
  }
  async eval(expression) {
    const r = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
    if (r.exceptionDetails) throw new Error('eval: ' + ((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text) + '\n  in: ' + expression.slice(0, 200));
    return r.result.value;
  }
  async waitFor(expression, timeout = 10000, every = 50) {
    const t0 = Date.now();
    for (;;) {
      let v; try { v = await this.eval(expression); } catch (e) { v = undefined; }
      if (v) return v;
      if (Date.now() - t0 > timeout) throw new Error('timeout after ' + timeout + ' ms waiting for: ' + expression);
      await new Promise(r => setTimeout(r, every));
    }
  }
  click(sel) { return this.eval('(() => { const el = document.querySelector(' + JSON.stringify(sel) + '); if (!el) throw new Error("no element ' + sel.replace(/"/g, '\\"') + '"); el.click(); return true; })()'); }
  async mouseClick(sel) {
    const r = await this.eval('(() => { const el = document.querySelector(' + JSON.stringify(sel) + '); if (!el) return null; el.scrollIntoView({block: "center"}); const b = el.getBoundingClientRect(); return {x: b.left + b.width / 2, y: b.top + b.height / 2}; })()');
    if (!r) throw new Error('no element ' + sel);
    for (const type of ['mousePressed', 'mouseReleased']) await this.send('Input.dispatchMouseEvent', { type, x: r.x, y: r.y, button: 'left', clickCount: 1 });
    return true;
  }
  async key(key) {
    const codes = { ArrowRight: 39, ArrowLeft: 37, Enter: 13, Tab: 9, Escape: 27 };
    for (const type of ['keyDown', 'keyUp']) await this.send('Input.dispatchKeyEvent', { type, key, code: key, windowsVirtualKeyCode: codes[key] || 0 });
  }
  theme(t) { return this.eval(t ? 'document.documentElement.setAttribute("data-theme", ' + JSON.stringify(t) + ')' : 'document.documentElement.removeAttribute("data-theme")'); }
  overflow() {
    return this.eval(`(() => {
      const se = document.scrollingElement, cw = document.documentElement.clientWidth;
      const out = [];
      if (se.scrollWidth > cw + 1) for (const el of document.querySelectorAll('body *')) {
        const b = el.getBoundingClientRect();
        if (b.width && b.right > cw + 1 && getComputedStyle(el).position !== 'fixed') {
          let p = el.parentElement, clipped = false;
          while (p && p !== document.body) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden') { clipped = true; break; } p = p.parentElement; }
          if (!clipped) out.push(el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\\s+/).join('.') : '') + ' right=' + Math.round(b.right));
        }
        if (out.length >= 8) break;
      }
      return { scrollWidth: se.scrollWidth, clientWidth: cw, innerWidth: innerWidth, ok: se.scrollWidth <= cw + 1, culprits: out };
    })()`);
  }
  async screenshot(file, { full = false, clip = null } = {}) {
    mkdirSync(dirname(file), { recursive: true });
    const params = { format: 'png' };
    if (clip) Object.assign(params, { captureBeyondViewport: true, clip: Object.assign({ scale: 1 }, clip) });
    else if (full) {
      const sz = await this.eval('({ w: document.documentElement.clientWidth, h: Math.min(document.documentElement.scrollHeight, 16000) })');
      Object.assign(params, { captureBeyondViewport: true, clip: { x: 0, y: 0, width: sz.w, height: sz.h, scale: 1 } });
    }
    const r = await this.send('Page.captureScreenshot', params);
    writeFileSync(file, Buffer.from(r.data, 'base64'));
    return file;
  }
  close() { return this.conn.send('Target.closeTarget', { targetId: this.targetId }); }
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json' };
export function serve(dir) {
  return new Promise(res => {
    const srv = createServer((req, rsp) => {
      const p = join(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname));
      if (!p.startsWith(dir) || !existsSync(p) || !statSync(p).isFile()) { rsp.writeHead(404); rsp.end('not found'); return; }
      rsp.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' });
      rsp.end(readFileSync(p));
    });
    srv.listen(0, '127.0.0.1', () => res({ url: 'http://127.0.0.1:' + srv.address().port + '/', close: () => srv.close() }));
  });
}

// the window.claude.hot stub of design §6.10, plus an optional data-theme
export const hotStub = (data, theme) => `
  window.claude = { hot: { data: ${JSON.stringify(data || {})}, snapshot(f) { window.__snap = f; }, ready(cb) { cb(this.data); } } };
  ${theme ? `document.addEventListener('readystatechange', () => document.documentElement.setAttribute('data-theme', ${JSON.stringify(theme)}), { once: true });` : ''}`;
