// Capture d'écran via le protocole CDP de Chrome (aucune dépendance).
// Usage : node tools/shoot.mjs <url> <sortie.png> [largeur] [hauteur] [full|view] [waitMs] [scrollY]
import { spawn } from "node:child_process";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const [url, out, w = "1440", h = "900", mode = "full", waitMs = "1200", scrollY = "0", selector = ""] = process.argv.slice(2);
const W = parseInt(w, 10), H = parseInt(h, 10);
const port = 9400 + Math.floor(Math.random() * 300);
const profile = mkdtempSync(join(tmpdir(), "cdp-"));

const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", [
  "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run",
  "--no-default-browser-check", "--disable-extensions", "--force-device-scale-factor=1",
  `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
  `--window-size=${W},${H}`, "about:blank"
], { stdio: "ignore" });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJSON(path, opts) {
  const res = await fetch(`http://127.0.0.1:${port}${path}`, opts);
  return res.json();
}

async function main() {
  let version;
  for (let i = 0; i < 60; i++) {
    try { version = await getJSON("/json/version"); break; } catch { await sleep(250); }
  }
  if (!version) throw new Error("Chrome ne répond pas");

  const target = await getJSON("/json/new?about:blank", { method: "PUT" });
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

  let id = 0;
  const pending = new Map();
  const events = [];
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { res, rej } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? rej(new Error(JSON.stringify(msg.error))) : res(msg.result);
    } else if (msg.method) events.push(msg);
  };
  const send = (method, params = {}) => new Promise((res, rej) => {
    const mid = ++id;
    pending.set(mid, { res, rej });
    ws.send(JSON.stringify({ id: mid, method, params }));
  });

  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", {
    width: W, height: H, deviceScaleFactor: 1, mobile: false
  });

  await send("Page.navigate", { url });
  for (let i = 0; i < 120; i++) {
    if (events.some((e) => e.method === "Page.loadEventFired")) break;
    await sleep(100);
  }
  await sleep(parseInt(waitMs, 10));

  if (mode === "full") {
    const { result } = await send("Runtime.evaluate", {
      expression: "Math.max(document.body.scrollHeight, document.documentElement.scrollHeight)",
      returnByValue: true
    });
    const full = Math.min(result.value, 16000);
    const shot = await send("Page.captureScreenshot", {
      format: "png", captureBeyondViewport: true,
      clip: { x: 0, y: 0, width: W, height: full, scale: 1 }
    });
    writeFileSync(out, Buffer.from(shot.data, "base64"));
    console.log(`${out} -> ${W}x${full}`);
  } else {
    if (selector) {
      await send("Runtime.evaluate", {
        expression: `(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (el) { const y = el.getBoundingClientRect().top + window.scrollY - ${parseInt(scrollY, 10) || 0}; window.scrollTo(0, y); } return window.scrollY; })()`,
        returnByValue: true
      });
      await sleep(900);
    } else if (parseInt(scrollY, 10) > 0) {
      await send("Runtime.evaluate", { expression: `window.scrollTo(0, ${parseInt(scrollY, 10)})` });
      await sleep(900);
    }
    const shot = await send("Page.captureScreenshot", { format: "png" });
    writeFileSync(out, Buffer.from(shot.data, "base64"));
    console.log(`${out} -> ${W}x${H}`);
  }

  ws.close();
}

main()
  .catch((e) => { console.error("ERREUR:", e.message); process.exitCode = 1; })
  .finally(() => setTimeout(() => { try { chrome.kill(); } catch {} process.exit(0); }, 300));
