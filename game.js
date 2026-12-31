"use strict";

/*
  Game Mode: a small Snake game that opens in a pop-up.
  Self-contained: adds its own button, dialog and styles. No libraries, no data sent anywhere.
  The only thing stored is the best score, in this browser only (localStorage, optional).
*/
(() => {
  const GRID = 20;
  const STEPS = [
    "copy-paste", "VLOOKUP", "re-keying", "file renaming", "chasing an email",
    "manual check", "format fix", "reconciling", "download, rename, upload", "version v2_final_FINAL"
  ];
  const STORAGE_KEY = "wk-game-best";

  const css = `
.gm-open {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin: 0;
  padding: 0;
  border: 0;
  background: none;
  color: #aab3c2;
  font-family: var(--font-body, system-ui, sans-serif);
  font-size: 13px;
  font-weight: 600;
  line-height: inherit;
  cursor: pointer;
  position: relative;
  transition: color .2s ease;
}
.gm-open svg { width: 15px; height: 15px; flex: none; color: var(--cyan, #68e0ee); }
.gm-open::after {
  position: absolute; right: 0; bottom: -7px; left: 0; height: 1px; content: "";
  background: linear-gradient(90deg, var(--blue, #6c8cff), var(--cyan, #68e0ee));
  transform: scaleX(0); transform-origin: left; transition: transform .2s ease;
}
.gm-open:hover, .gm-open:focus-visible { color: var(--text, #f2f5fb); }
.gm-open:hover::after, .gm-open:focus-visible::after { transform: scaleX(1); }
@media (max-width: 600px) {
  .gm-open { width: 100%; padding: 12px 3px; border-bottom: 1px solid rgba(151,169,198,.08); font-size: 12px; text-align: left; }
  .gm-open::after { display: none; }
}
@media (min-width: 601px) and (max-width: 860px) {
  #primary-navigation { gap: 14px; }
  #primary-navigation a, .gm-open { font-size: 12px; white-space: nowrap; }
  #primary-navigation .nav-contact { padding: 8px 10px; }
  .gm-open span {
    position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0;
    overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0;
  }
  .gm-open svg { width: 18px; height: 18px; }
}
@media print { .gm-open { display: none; } }

.gm-dialog {
  width: min(460px, calc(100% - 24px));
  max-height: calc(100dvh - 24px);
  padding: 0;
  overflow: auto;
  border: 1px solid rgba(151,169,198,.22);
  border-radius: 15px;
  background: rgba(15,19,27,.97);
  color: #dfe7ff;
  font-family: var(--font-body, system-ui, sans-serif);
}
.gm-dialog::backdrop { background: rgba(3,6,12,.78); backdrop-filter: blur(7px); }
.gm-shell { padding: 18px 18px 16px; }
.gm-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
.gm-eyebrow { margin: 0; color: var(--cyan, #68e0ee); font: 10px var(--font-mono, monospace); letter-spacing: .12em; }
.gm-title { margin: 4px 0 0; font-size: 18px; line-height: 1.25; color: #f2f5fb; }
.gm-close {
  width: 34px; height: 34px; flex: none;
  border: 1px solid rgba(151,169,198,.22); border-radius: 9px;
  background: transparent; color: #dfe7ff; font-size: 20px; line-height: 1; cursor: pointer;
}
.gm-close:hover, .gm-close:focus-visible { border-color: var(--cyan, #68e0ee); color: var(--cyan, #68e0ee); }
.gm-hud {
  display: flex; justify-content: space-between; gap: 10px;
  margin: 14px 0 8px; font: 11px var(--font-mono, monospace); color: #9aa6ba; letter-spacing: .04em;
}
.gm-hud strong { color: #f2f5fb; font-weight: 500; }
.gm-stage { position: relative; width: 100%; aspect-ratio: 1; }
.gm-canvas {
  outline: none;
  display: block; width: 100%; height: 100%;
  border: 1px solid rgba(151,169,198,.2); border-radius: 10px;
  background: #0a0e17; touch-action: none;
}
.gm-overlay {
  position: absolute; inset: 0; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 10px;
  padding: 18px; border-radius: 10px; text-align: center;
  background: rgba(8,11,18,.82);
}
.gm-overlay[hidden] { display: none; }
.gm-overlay h3 { margin: 0; font-size: 17px; color: #f2f5fb; }
.gm-overlay p { margin: 0; max-width: 320px; font-size: 13px; line-height: 1.6; color: #b3bdcf; }
.gm-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-top: 4px; }
.gm-btn {
  padding: 9px 16px; border: 1px solid rgba(151,169,198,.28); border-radius: 9px;
  background: rgba(18,24,37,.9); color: #dfe7ff; font: 600 12px var(--font-body, system-ui, sans-serif); cursor: pointer;
}
.gm-btn:hover, .gm-btn:focus-visible { border-color: var(--cyan, #68e0ee); color: var(--cyan, #68e0ee); }
.gm-btn-primary { border-color: transparent; background: linear-gradient(135deg, #6c8cff, #3f9fb0); color: #fff; }
.gm-btn-primary:hover, .gm-btn-primary:focus-visible { color: #fff; border-color: var(--cyan, #68e0ee); }
.gm-hint { margin: 10px 0 0; text-align: center; font-size: 11px; color: #7f8aa0; }
.gm-pad { display: none; margin-top: 12px; grid-template-columns: repeat(3, 56px); grid-template-rows: repeat(2, 48px); gap: 8px; justify-content: center; }
.gm-pad button {
  border: 1px solid rgba(151,169,198,.25); border-radius: 10px; background: rgba(18,24,37,.9);
  color: #dfe7ff; font-size: 18px; cursor: pointer; touch-action: manipulation;
}
.gm-pad button:active { border-color: var(--cyan, #68e0ee); }
.gm-pad .up { grid-column: 2; grid-row: 1; }
.gm-pad .left { grid-column: 1; grid-row: 2; }
.gm-pad .down { grid-column: 2; grid-row: 2; }
.gm-pad .right { grid-column: 3; grid-row: 2; }
@media (pointer: coarse) { .gm-pad { display: grid; } .gm-hint .gm-keys { display: none; } }
`;

  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="7" width="19" height="11" rx="4"/><path d="M7.5 10.5v4M5.5 12.5h4"/><circle cx="15.5" cy="11.5" r=".9" fill="currentColor"/><circle cx="18" cy="13.5" r=".9" fill="currentColor"/></svg>';

  const openBtn = document.createElement("button");
  openBtn.className = "gm-open";
  openBtn.type = "button";
  openBtn.setAttribute("aria-haspopup", "dialog");
  openBtn.innerHTML = `${ICON}<span>Game Mode</span>`;
  const nav = document.querySelector("#primary-navigation");
  if (nav) {
    nav.insertBefore(openBtn, nav.firstElementChild);   // first item, before "Approach"
  } else {
    document.body.appendChild(openBtn);
  }

  const dialog = document.createElement("dialog");
  dialog.className = "gm-dialog";
  dialog.setAttribute("aria-labelledby", "gm-title");
  dialog.innerHTML = `
    <div class="gm-shell">
      <div class="gm-head">
        <div>
          <p class="gm-eyebrow">GAME MODE</p>
          <h2 class="gm-title" id="gm-title">Snake: automate the manual steps</h2>
        </div>
        <button class="gm-close" type="button" aria-label="Close game">×</button>
      </div>
      <div class="gm-hud" aria-hidden="true">
        <span>Steps automated: <strong class="gm-score">0</strong></span>
        <span class="gm-last"></span>
        <span>Best: <strong class="gm-best">0</strong></span>
      </div>
      <div class="gm-stage">
        <canvas class="gm-canvas" tabindex="-1" aria-label="Snake game board"></canvas>
        <div class="gm-overlay gm-start">
          <h3>Ready?</h3>
          <p>Collect the manual steps to automate them. Don't hit the walls, and don't hit yourself.</p>
          <div class="gm-actions"><button class="gm-btn gm-btn-primary gm-go" type="button">Start</button></div>
        </div>
        <div class="gm-overlay gm-paused" hidden>
          <h3>Paused</h3>
          <div class="gm-actions"><button class="gm-btn gm-btn-primary gm-resume" type="button">Resume</button></div>
        </div>
        <div class="gm-overlay gm-over" hidden role="status" aria-live="polite">
          <h3 class="gm-over-title"></h3>
          <p class="gm-over-text"></p>
          <div class="gm-actions">
            <button class="gm-btn gm-btn-primary gm-again" type="button">Play again</button>
            <a class="gm-btn gm-projects" href="#projects">See what I've really automated</a>
          </div>
        </div>
      </div>
      <div class="gm-pad" aria-label="On-screen controls">
        <button class="up" type="button" aria-label="Up">↑</button>
        <button class="left" type="button" aria-label="Left">←</button>
        <button class="down" type="button" aria-label="Down">↓</button>
        <button class="right" type="button" aria-label="Right">→</button>
      </div>
      <p class="gm-hint"><span class="gm-keys">Arrow keys or WASD to steer. Space to pause. </span>Swipe on the board to steer. Esc closes.</p>
    </div>`;
  document.body.appendChild(dialog);

  const $ = (s) => dialog.querySelector(s);
  const canvas = $(".gm-canvas");
  const ctx = canvas.getContext("2d");
  const scoreEl = $(".gm-score");
  const bestEl = $(".gm-best");
  const lastEl = $(".gm-last");
  const startOverlay = $(".gm-start");
  const pausedOverlay = $(".gm-paused");
  const overOverlay = $(".gm-over");

  let state = "ready"; // ready | running | paused | over
  let snake, dir, queue, food, score, timer, best = 0;

  try { best = Number(localStorage.getItem(STORAGE_KEY)) || 0; } catch (e) { best = 0; }
  bestEl.textContent = String(best);

  const DIRS = {
    up: { x: 0, y: -1 }, down: { x: 0, y: 1 },
    left: { x: -1, y: 0 }, right: { x: 1, y: 0 }
  };

  function size() {
    const rect = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    const px = Math.max(200, Math.round(rect.width * ratio));
    if (canvas.width !== px) { canvas.width = px; canvas.height = px; }
    draw();
  }

  function reset() {
    snake = [{ x: 9, y: 10 }, { x: 8, y: 10 }, { x: 7, y: 10 }];
    dir = DIRS.right;
    queue = [];
    score = 0;
    scoreEl.textContent = "0";
    lastEl.textContent = "";
    placeFood();
    draw();
  }

  function placeFood() {
    const free = [];
    for (let x = 0; x < GRID; x++) {
      for (let y = 0; y < GRID; y++) {
        if (!snake.some((s) => s.x === x && s.y === y)) free.push({ x, y });
      }
    }
    food = free[Math.floor(Math.random() * free.length)] || null;
  }

  function speed() { return Math.max(70, 135 - score * 3); }

  function schedule() {
    clearTimeout(timer);
    if (state === "running") timer = setTimeout(tick, speed());
  }

  function turn(name) {
    const next = DIRS[name];
    const base = queue.length ? queue[queue.length - 1] : dir;
    if (next.x === -base.x && next.y === -base.y) return; // no instant reverse
    if (next.x === base.x && next.y === base.y) return;
    if (queue.length < 2) queue.push(next);
  }

  function tick() {
    if (queue.length) dir = queue.shift();
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

    if (head.x < 0 || head.y < 0 || head.x >= GRID || head.y >= GRID) return end("wall");
    const eating = food && head.x === food.x && head.y === food.y;
    const body = eating ? snake : snake.slice(0, -1);
    if (body.some((s) => s.x === head.x && s.y === head.y)) return end("self");

    snake.unshift(head);
    if (eating) {
      score += 1;
      scoreEl.textContent = String(score);
      lastEl.textContent = "+1 " + STEPS[Math.floor(Math.random() * STEPS.length)];
      placeFood();
      if (!food) return end("win");
    } else {
      snake.pop();
    }
    draw();
    schedule();
  }

  function message(cause) {
    const n = score;
    const steps = n === 1 ? "1 manual step" : n + " manual steps";
    let title = cause === "wall" ? "Hit the wall." : cause === "self" ? "You ran into yourself." : "Board cleared.";
    let note = cause === "wall" ? "Even automation has boundaries."
      : cause === "self" ? "Classic circular reference."
      : "Nothing manual left. Suspiciously efficient.";
    let line;
    if (n === 0) line = "Zero steps automated. The spreadsheets are safe, for now.";
    else if (n < 5) line = `${steps} automated. A decent start. Someone still has to press F5.`;
    else if (n < 10) line = `${steps} gone. Your future self sends thanks.`;
    else if (n < 20) line = `${steps} automated. Someone just got their Friday afternoon back.`;
    else line = `${steps} automated. The process maps are getting nervous.`;
    return { title, text: `${note} ${line}` };
  }

  function end(cause) {
    state = "over";
    clearTimeout(timer);
    if (score > best) {
      best = score;
      bestEl.textContent = String(best);
      try { localStorage.setItem(STORAGE_KEY, String(best)); } catch (e) { /* storage unavailable: ignore */ }
    }
    const m = message(cause);
    $(".gm-over-title").textContent = m.title;
    $(".gm-over-text").textContent = m.text + (score > 0 && score === best ? " New best." : "");
    draw();
    overOverlay.hidden = false;
    $(".gm-again").focus();
  }

  function start() {
    reset();
    startOverlay.hidden = true;
    pausedOverlay.hidden = true;
    overOverlay.hidden = true;
    state = "running";
    canvas.focus({ preventScroll: true });
    schedule();
  }

  function pause() {
    if (state !== "running") return;
    state = "paused";
    clearTimeout(timer);
    pausedOverlay.hidden = false;
    $(".gm-resume").focus();
  }

  function resume() {
    if (state !== "paused") return;
    pausedOverlay.hidden = true;
    state = "running";
    schedule();
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function draw() {
    const w = canvas.width;
    const c = w / GRID;
    ctx.clearRect(0, 0, w, w);
    ctx.fillStyle = "#0a0e17";
    ctx.fillRect(0, 0, w, w);
    ctx.strokeStyle = "rgba(151,169,198,.06)";
    ctx.lineWidth = 1;
    for (let i = 1; i < GRID; i++) {
      ctx.beginPath(); ctx.moveTo(i * c, 0); ctx.lineTo(i * c, w); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * c); ctx.lineTo(w, i * c); ctx.stroke();
    }
    if (!snake) return;

    if (food) { // a tiny document: one manual step
      const fx = food.x * c + c * 0.17, fy = food.y * c + c * 0.1, fw = c * 0.66, fh = c * 0.8;
      ctx.fillStyle = "#e9defd";
      roundRect(fx, fy, fw, fh, c * 0.1); ctx.fill();
      ctx.strokeStyle = "#b294ff";
      ctx.lineWidth = Math.max(1, c * 0.07);
      ctx.beginPath();
      ctx.moveTo(fx + fw * 0.2, fy + fh * 0.32); ctx.lineTo(fx + fw * 0.8, fy + fh * 0.32);
      ctx.moveTo(fx + fw * 0.2, fy + fh * 0.52); ctx.lineTo(fx + fw * 0.8, fy + fh * 0.52);
      ctx.moveTo(fx + fw * 0.2, fy + fh * 0.72); ctx.lineTo(fx + fw * 0.55, fy + fh * 0.72);
      ctx.stroke();
    }

    snake.forEach((s, i) => {
      const t = i / Math.max(1, snake.length - 1);
      const r = Math.round(104 + (108 - 104) * t), g = Math.round(224 + (140 - 224) * t), b = Math.round(238 + (255 - 238) * t);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      roundRect(s.x * c + c * 0.06, s.y * c + c * 0.06, c * 0.88, c * 0.88, c * 0.24);
      ctx.fill();
    });
    const h = snake[0];
    ctx.fillStyle = "#0a0e17";
    const ex = dir.x === 0 ? [0.3, 0.7] : [dir.x > 0 ? 0.68 : 0.32, dir.x > 0 ? 0.68 : 0.32];
    const ey = dir.y === 0 ? [0.3, 0.7] : [dir.y > 0 ? 0.68 : 0.32, dir.y > 0 ? 0.68 : 0.32];
    for (let k = 0; k < 2; k++) {
      ctx.beginPath();
      ctx.arc(h.x * c + ex[k] * c, h.y * c + ey[k] * c, c * 0.075, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // ---- open / close
  function openGame() {
    if (!dialog.open) dialog.showModal();
    state = "ready";
    startOverlay.hidden = false; pausedOverlay.hidden = true; overOverlay.hidden = true;
    reset();
    requestAnimationFrame(size);
    $(".gm-go").focus();
  }

  function stopGame() {
    clearTimeout(timer);
    state = "ready";
  }

  openBtn.addEventListener("click", () => {
    const toggle = document.querySelector(".menu-toggle");
    if (toggle && toggle.getAttribute("aria-expanded") === "true") toggle.click();
    openGame();
  });
  $(".gm-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", stopGame);
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  $(".gm-go").addEventListener("click", start);
  $(".gm-again").addEventListener("click", start);
  $(".gm-resume").addEventListener("click", resume);
  $(".gm-projects").addEventListener("click", () => dialog.close());
  window.addEventListener("resize", () => { if (dialog.open) size(); });

  // ---- keyboard
  const KEYS = {
    ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
    w: "up", s: "down", a: "left", d: "right", W: "up", S: "down", A: "left", D: "right"
  };
  document.addEventListener("keydown", (e) => {
    if (!dialog.open) return;
    const name = KEYS[e.key];
    if (name) {
      e.preventDefault();
      if (state === "ready") start();
      if (state === "running") turn(name);
      return;
    }
    if (e.key === " " && !(e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement)) {
      e.preventDefault();
      if (state === "running") pause(); else if (state === "paused") resume();
    }
    if ((e.key === "p" || e.key === "P")) { if (state === "running") pause(); else if (state === "paused") resume(); }
  });

  // ---- on-screen pad
  dialog.querySelectorAll(".gm-pad button").forEach((b) => {
    b.addEventListener("click", () => {
      const name = b.className;
      if (state === "ready") start();
      if (state === "running") turn(name);
    });
  });

  // ---- swipe
  let touchStart = null;
  canvas.addEventListener("touchstart", (e) => {
    const t = e.changedTouches[0];
    touchStart = { x: t.clientX, y: t.clientY };
  }, { passive: true });
  canvas.addEventListener("touchmove", (e) => e.preventDefault(), { passive: false });
  canvas.addEventListener("touchend", (e) => {
    if (!touchStart) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.x, dy = t.clientY - touchStart.y;
    touchStart = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    if (state === "ready") start();
    if (state === "running") turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
  }, { passive: true });

  // ---- pause when the visitor leaves the tab
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
  window.addEventListener("blur", pause);

})();
