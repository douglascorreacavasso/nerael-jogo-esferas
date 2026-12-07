// Mini cliente CDP (Chrome DevTools Protocol) para o Microsoft Edge em modo headless, sem bibliotecas de fora.
// Usa o WebSocket que já vem no Node 22+. Abre um Edge com perfil temporário próprio e fecha só ele no fim.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const EDGES = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'];
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

export async function abrirNavegador({ porta = 9333 + Math.floor(Math.random() * 400) } = {}) {
  // NAVEGADOR=chromium: o Chromium já instalado no PC (cache do Playwright, mesmo motor do Chrome e do Chrome do Android); padrão: Edge
  const CHROMIUM = [process.env.LOCALAPPDATA + '/ms-playwright/chromium-1234/chrome-win64/chrome.exe'];
  const exe = (process.env.NAVEGADOR === 'chromium' ? CHROMIUM : EDGES).find(existsSync);
  if (!exe) throw new Error('Edge não encontrado');
  const perfil = mkdtempSync(join(tmpdir(), 'esferas-edge-'));
  const proc = spawn(exe, ['--headless=new', '--disable-gpu-sandbox', '--no-first-run', '--no-default-browser-check', '--mute-audio', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--disable-features=IntensiveWakeUpThrottling,CalculateNativeWinOcclusion', '--remote-debugging-port=' + porta,
    '--user-data-dir=' + perfil, '--window-size=1600,900', 'about:blank'], { stdio: 'ignore' });
  let lista = null;
  for (let i = 0; i < 60 && !lista; i++) {
    await espera(250);
    try { lista = await (await fetch(`http://127.0.0.1:${porta}/json/list`)).json(); } catch { /* ainda subindo */ }
  }
  if (!lista) { proc.kill(); throw new Error('Edge não respondeu'); }
  const alvo = lista.find((t) => t.type === 'page');
  const ws = new WebSocket(alvo.webSocketDebuggerUrl);
  await new Promise((ok, falha) => { ws.onopen = ok; ws.onerror = falha; });
  let id = 0; const pend = new Map(); const ouvintes = [];
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pend.has(d.id)) { const p = pend.get(d.id); pend.delete(d.id); d.error ? p.falha(new Error(d.error.message)) : p.ok(d.result); }
    else if (d.method) ouvintes.forEach((f) => f(d));
  };
  const enviar = (method, params = {}) => new Promise((ok, falha) => { const k = ++id; pend.set(k, { ok, falha }); ws.send(JSON.stringify({ id: k, method, params })); });
  await enviar('Page.enable'); await enviar('Runtime.enable'); await enviar('Log.enable');
  const erros = [];
  ouvintes.push((d) => {
    if (d.method === 'Runtime.exceptionThrown') erros.push('EXCEÇÃO: ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text));
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') erros.push('console.error: ' + d.params.args.map((a) => a.value ?? a.description).join(' '));
  });
  const nav = {
    enviar, erros,
    async tamanho(w, h, movel = false, escala = 1) {
      await enviar('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: escala, mobile: movel });
      if (movel) await enviar('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    },
    async ir(url) { await enviar('Page.navigate', { url }); await espera(400); await this.esperar('document.readyState === "complete"'); },
    async js(expr) {
      const r = await enviar('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error('JS: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
      return r.result.value;
    },
    async esperar(expr, ms = 15000) {
      const t = Date.now();
      while (Date.now() - t < ms) { try { if (await this.js(expr)) return true; } catch { /* página trocando */ } await espera(120); }
      throw new Error('tempo esgotado esperando: ' + expr);
    },
    async foto(caminho) {
      const { writeFileSync } = await import('node:fs');
      // o Edge invisível às vezes não gera quadro novo quando nada se mexe na página (modo leve): cutuca o estilo
      // e, se a foto não vier em 15 s, tenta de novo pela superfície
      let r = null;
      for (let t = 0; t < 3 && !r; t++) {
        try { await enviar('Runtime.evaluate', { expression: "document.documentElement.style.setProperty('--cutuca', String(Math.random()))" }); } catch {}
        r = await Promise.race([enviar('Page.captureScreenshot', { format: 'png', fromSurface: true }), espera(15000).then(() => null)]);
      }
      if (!r) throw new Error('foto não veio: ' + caminho);
      writeFileSync(caminho, Buffer.from(r.data, 'base64'));
    },
    async clicar(x, y) {
      for (const type of ['mousePressed', 'mouseReleased']) await enviar('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
    },
    // 07/12: VÍDEO da tela (o doug quer ver a animação, não só a foto): quadros do screencast do navegador → mp4 (ffmpeg)
    async video(caminho, segundos = 6, larg = 1280, alt = 720, soFotos = false) {
      const fs = await import('node:fs'); const path = await import('node:path'); const { execFileSync } = await import('node:child_process');
      const dir = fs.mkdtempSync(join(tmpdir(), 'esferas-video-'));
      const quadros = [];
      const ouvir = (d) => {
        if (d.method !== 'Page.screencastFrame') return;
        const n = quadros.length; const f = path.join(dir, 'q' + String(n).padStart(5, '0') + '.jpg');
        fs.writeFileSync(f, Buffer.from(d.params.data, 'base64')); quadros.push({ f, t: d.params.metadata.timestamp });
        enviar('Page.screencastFrameAck', { sessionId: d.params.sessionId }).catch(() => {});
      };
      ouvintes.push(ouvir);
      // soFotos: a página de abertura clara (mix-blend-mode) sai escura no screencast do headless; foto a foto sai certa
      if (!soFotos) await enviar('Page.startScreencast', { format: 'jpeg', quality: 82, maxWidth: larg, maxHeight: alt, everyNthFrame: 1 });
      const t0 = Date.now();
      while (!soFotos && Date.now() - t0 < segundos * 1000) {     // cutuca para o headless gerar quadro mesmo quando só o CSS anima
        try { await enviar('Runtime.evaluate', { expression: "document.documentElement.style.setProperty('--cutuca', String(Math.random()))" }); } catch {}
        await espera(33);
      }
      if (!soFotos) await enviar('Page.stopScreencast');
      ouvintes.splice(ouvintes.indexOf(ouvir), 1);
      if (quadros.length < 8) {        // o screencast às vezes para de mandar quadros: grava foto a foto (mais lento, mas vem)
        quadros.length = 0;
        const t1 = Date.now();
        while (Date.now() - t1 < segundos * 1000) {
          try { await enviar('Runtime.evaluate', { expression: "document.documentElement.style.setProperty('--cutuca', String(Math.random()))" }); } catch {}
          const r = await Promise.race([enviar('Page.captureScreenshot', { format: 'jpeg', quality: 80, fromSurface: true }), espera(4000).then(() => null)]);
          if (!r) continue;
          const f = path.join(dir, 'f' + String(quadros.length).padStart(5, '0') + '.jpg');
          fs.writeFileSync(f, Buffer.from(r.data, 'base64')); quadros.push({ f, t: (Date.now()) / 1000 });
        }
      }
      if (quadros.length < 2) throw new Error('vídeo sem quadros: ' + caminho);
      let lista = '';
      const barra = (s) => s.split(String.fromCharCode(92)).join('/');
      quadros.forEach((q, i) => { const dur = i + 1 < quadros.length ? Math.max(0.001, quadros[i + 1].t - q.t) : 0.04; lista += "file '" + barra(q.f) + "'\nduration " + dur.toFixed(4) + '\n'; });
      lista += "file '" + barra(quadros[quadros.length - 1].f) + "'\n";
      fs.writeFileSync(path.join(dir, 'lista.txt'), lista);
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'lista.txt'), '-vf', 'fps=30,scale=' + larg + ':-2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', '-movflags', '+faststart', caminho]);
      fs.rmSync(dir, { recursive: true, force: true });
      return quadros.length;
    },
    espera,
    async fechar() { try { ws.close(); } catch {} proc.kill(); await espera(600); try { rmSync(perfil, { recursive: true, force: true }); } catch {} }
  };
  return nav;
}
