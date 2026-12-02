// Svetozar Skalper Corporation — the club. No trackers, no network calls: everything here runs in your browser.
"use strict";

const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (selector, root = document) => root.querySelector(selector);
// Shared club state: the elevator writes the floor, the dancefloor writes the bass, the haze reads both.
const club = { floor: "D", bass: 0 };

/* ── The door: the handshake types itself once, on arrival ─────────────────── */
(function handshake() {
  const list = $("#handshake");
  if (!list || calm) return;
  const lines = [...list.children];
  const cmd = lines[0];
  const prompt = cmd.firstElementChild;
  const command = cmd.textContent.replace(prompt.textContent, "").trim();
  list.classList.add("is-typing");
  cmd.textContent = "";
  cmd.append(prompt, document.createTextNode(" "));
  const typed = document.createTextNode("");
  cmd.append(typed);

  const show = (line) => {
    lines.forEach((l) => l.classList.remove("is-current"));
    line.classList.add("is-shown", "is-current");
  };
  show(cmd);
  let i = 0;
  const type = () => {
    typed.data = command.slice(0, ++i);
    if (i < command.length) return setTimeout(type, 28 + Math.random() * 40);
    let at = 420;
    lines.slice(1).forEach((line) => {
      at += line.classList.contains("granted") ? 520 : 260;
      setTimeout(() => show(line), at);
    });
  };
  setTimeout(type, 500);
})();

/* ── The elevator: shows the floor you're on ───────────────────────────────── */
(function elevator() {
  const display = $("#floor-now");
  const links = [...document.querySelectorAll(".elevator__buttons a")];
  const floors = [...document.querySelectorAll("main [data-floor]")];
  if (!display || !("IntersectionObserver" in window)) return;
  const bar = $(".elevator__buttons");
  const set = (floor) => {
    club.floor = floor;
    display.textContent = floor;
    links.forEach((a) => (a.dataset.floor === floor ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
    // On the mobile bar, keep the lit button in view.
    const lit = links.find((a) => a.dataset.floor === floor);
    if (lit && bar.scrollWidth > bar.clientWidth) {
      const r = lit.getBoundingClientRect(), br = bar.getBoundingClientRect();
      bar.scrollTo({ left: bar.scrollLeft + (r.left + r.width / 2) - (br.left + br.width / 2), behavior: calm ? "auto" : "smooth" });
    }
  };
  const seen = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && set(e.target.dataset.floor)),
    { rootMargin: "-45% 0px -50% 0px" },
  );
  floors.forEach((f) => seen.observe(f));
  set(floors[0].dataset.floor);
})();

/* ── The casino: provably fair dice with play chips ────────────────────────── */
(function dice() {
  const root = $("#dice");
  if (!root) return;
  const el = {
    roll: $("#dice-roll"), verdict: $("#dice-verdict"), chips: $("#dice-chips"), hash: $("#dice-hash"),
    client: $("#dice-client"), nonce: $("#dice-nonce"), reveal: $("#dice-reveal"), button: $("#dice-roll-btn"),
  };
  const subtle = window.crypto && window.crypto.subtle;
  if (!subtle) {
    el.hash.textContent = "needs a secure (https) page";
    el.button.disabled = true;
    return;
  }
  const BET = 10, TARGET = 49.5;
  const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  const utf8 = (s) => new TextEncoder().encode(s);
  const newSeed = () => hex(crypto.getRandomValues(new Uint8Array(32)));
  const sha256 = async (s) => hex(await subtle.digest("SHA-256", utf8(s)));
  const hmac = async (key, msg) => {
    const k = await subtle.importKey("raw", utf8(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    return hex(await subtle.sign("HMAC", k, utf8(msg)));
  };

  let seed = newSeed(), chips = 1000, nonce = 0;
  const commit = async () => { el.hash.textContent = await sha256(seed); };
  commit();

  el.button.addEventListener("click", async () => {
    el.button.disabled = true;
    if (chips < BET) {
      chips = 1000;
      el.verdict.textContent = "busted. the house spots you another 1000";
      el.verdict.className = "dice__verdict";
    }
    const client = el.client.value.trim() || "skalper";
    const used = seed;
    const digest = await hmac(used, `${client}:${nonce}`);
    const roll = (parseInt(digest.slice(0, 8), 16) / 2 ** 32) * 100;
    const win = roll < TARGET;
    chips += win ? BET : -BET;
    el.roll.textContent = roll.toFixed(2).padStart(5, "0");
    el.verdict.textContent = win ? "you win 20 chips" : "the house thanks you";
    el.verdict.className = `dice__verdict ${win ? "win" : "lose"}`;
    el.chips.textContent = String(chips);
    el.reveal.textContent = `${used} (nonce ${nonce})`;
    el.reveal.classList.remove("dim");
    nonce += 1;
    el.nonce.textContent = String(nonce);
    seed = newSeed();
    await commit();
    el.button.disabled = false;
  });
})();

/* ── The casino: when it pours, it rains ─────────────────────────────────── */
(function makeItRain() {
  const button = $("#make-it-rain");
  if (!button) return;
  button.addEventListener("click", () => {
    if (calm) { button.textContent = "Bitcoin thrown. It's raining."; return; }
    for (let i = 0; i < 40; i++) {
      const coin = document.createElement("span");
      coin.className = "coin";
      coin.textContent = "₿";
      coin.setAttribute("aria-hidden", "true");
      coin.style.left = `${Math.random() * 96}vw`;
      coin.style.fontSize = `${18 + Math.random() * 28}px`;
      coin.style.setProperty("--dur", `${1.8 + Math.random() * 1.6}s`);
      coin.style.setProperty("--delay", `${Math.random() * 0.9}s`);
      coin.style.setProperty("--spin", `${Math.round((Math.random() * 2 - 1) * 540)}deg`);
      coin.addEventListener("animationend", () => coin.remove());
      document.body.append(coin);
    }
  });
})();

/* ── The dancefloor: a 145 BPM psytrance loop, synthesized in your browser ─── */
(function dancefloor() {
  const eq = $("#eq"), button = $("#beat");
  if (!eq || !button) return;
  const BPM = 145, BEAT = 60 / BPM, SIXTEENTH = BEAT / 4;
  const bars = [];
  for (let i = 0; i < 28; i++) {
    const bar = document.createElement("i");
    bar.style.setProperty("--h", `${35 + Math.round(Math.random() * 60)}%`);
    bar.style.setProperty("--d", `${(BEAT * [0.5, 1, 2][i % 3]).toFixed(3)}s`);
    eq.append(bar);
    bars.push(bar);
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  let rig = null, raf = 0;
  const levels = new Float32Array(28);

  const startRig = () => {
    const ctx = new AC();
    ctx.resume();
    const master = ctx.createGain();
    master.gain.value = 0.3;
    const glue = ctx.createDynamicsCompressor();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.55;
    master.connect(glue);
    glue.connect(analyser);
    analyser.connect(ctx.destination);

    const noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.2), ctx.sampleRate);
    const white = noise.getChannelData(0);
    for (let i = 0; i < white.length; i++) white[i] = Math.random() * 2 - 1;
    const decay = (g, t, peak, length) => {
      g.gain.setValueAtTime(peak, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + length);
    };
    const kick = (t) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(160, t);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.11);
      decay(g, t, 1, 0.3);
      o.connect(g); g.connect(master);
      o.start(t); o.stop(t + 0.32);
    };
    // The rolling bass: three sixteenths after every kick, filter opening and closing over the phrase.
    const bass = (t, freq, cutoff) => {
      const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = "sawtooth";
      o.frequency.value = freq;
      f.type = "lowpass";
      f.Q.value = 9;
      f.frequency.setValueAtTime(cutoff, t);
      f.frequency.exponentialRampToValueAtTime(140, t + SIXTEENTH);
      decay(g, t, 0.5, SIXTEENTH * 0.95);
      o.connect(f); f.connect(g); g.connect(master);
      o.start(t); o.stop(t + SIXTEENTH);
    };
    const hat = (t, level, length) => {
      const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      n.buffer = noise;
      f.type = "highpass";
      f.frequency.value = 7500;
      decay(g, t, level, length);
      n.connect(f); f.connect(g); g.connect(master);
      n.start(t); n.stop(t + length + 0.02);
    };
    // The psy zap: a quick falling squelch that answers the bass every other bar.
    const zap = (t) => {
      const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = "square";
      o.frequency.setValueAtTime(2400, t);
      o.frequency.exponentialRampToValueAtTime(160, t + BEAT * 0.6);
      f.type = "bandpass";
      f.Q.value = 4;
      f.frequency.setValueAtTime(3200, t);
      f.frequency.exponentialRampToValueAtTime(400, t + BEAT * 0.6);
      decay(g, t, 0.16, BEAT * 0.6);
      o.connect(f); f.connect(g); g.connect(master);
      o.start(t); o.stop(t + BEAT * 0.62);
    };
    const E2 = 82.41, G2 = 98, A2 = 110, E3 = 164.81;
    let step = 0, next = ctx.currentTime + 0.06;
    const schedule = () => {
      while (next < ctx.currentTime + 0.15) {
        const s = step % 16, bar = Math.floor(step / 16) % 4, pos = s % 4;
        if (pos === 0) kick(next);
        else bass(next, bar === 3 && s >= 12 ? [G2, A2, E3][pos - 1] : E2, 420 + 1500 * (0.5 + 0.5 * Math.sin(step / 24)));
        if (bar % 2 === 1 && s === 6) zap(next);
        if (pos === 2) hat(next, 0.22, 0.09);
        else if (pos !== 0) hat(next, 0.05, 0.03);
        next += SIXTEENTH;
        step += 1;
      }
    };
    schedule();
    const timer = setInterval(schedule, 25);
    return {
      analyser,
      stop() {
        clearInterval(timer);
        master.gain.setTargetAtTime(0, ctx.currentTime, 0.04);
        setTimeout(() => ctx.close(), 300);
      },
    };
  };

  // The equalizer shows the real spectrum: lows on the left, hats on the right.
  const draw = () => {
    const bins = new Uint8Array(rig.analyser.frequencyBinCount);
    rig.analyser.getByteFrequencyData(bins);
    bars.forEach((bar, i) => {
      const v = bins[Math.min(bins.length - 1, Math.round(1 + Math.pow(i / (bars.length - 1), 1.5) * 70))] / 255;
      levels[i] = Math.max(v, levels[i] * 0.93); // peak hold, so a hat lingers long enough to see
      bar.style.height = `${12 + levels[i] * 88}%`;
    });
    club.bass = (levels[0] + levels[1] + levels[2]) / 3;
    raf = requestAnimationFrame(draw);
  };

  const play = (on) => {
    button.setAttribute("aria-pressed", String(on));
    button.textContent = on ? "Kill the music" : "Drop the beat";
    if (on && AC) {
      rig = startRig();
      if (!calm) raf = requestAnimationFrame(draw);
    } else if (on) {
      eq.classList.add("is-on");
    } else {
      cancelAnimationFrame(raf);
      if (rig) rig.stop();
      rig = null;
      levels.fill(0);
      club.bass = 0;
      eq.classList.remove("is-on");
      bars.forEach((bar) => (bar.style.height = ""));
    }
  };
  button.addEventListener("click", () => play(button.getAttribute("aria-pressed") !== "true"));
  document.addEventListener("visibilitychange", () => document.hidden && rig && play(false));
})();

/* ── The garden: click the soil to grow a neural pathway ───────────────────── */
(function garden() {
  const canvas = $("#mycelium"), button = $("#grow");
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");
  const COLORS = ["#3df2ff", "#8040ff", "#ff4fc0", "#ffb347"];
  let tips = [], W = 0, H = 0, running = false;

  const fit = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    W = rect.width; H = rect.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = "round";
  };
  const shroom = (x, y) => {
    ctx.save();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
    ctx.font = "22px system-ui, 'Apple Color Emoji', 'Segoe UI Emoji', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("🍄", x, y);
    ctx.restore();
  };
  const sprout = (x, y) => {
    const n = 5 + Math.floor(Math.random() * 3), color = COLORS[Math.floor(Math.random() * COLORS.length)];
    for (let i = 0; i < n; i++) {
      tips.push({ x, y, a: (i / n) * Math.PI * 2 + Math.random() * 0.6, life: 70 + Math.random() * 70, w: 2.4, color, depth: 0 });
    }
    return { x, y };
  };
  const step = () => {
    const next = [];
    for (const t of tips) {
      const nx = t.x + Math.cos(t.a) * 2.2, ny = t.y + Math.sin(t.a) * 2.2;
      ctx.strokeStyle = t.color;
      ctx.shadowColor = t.color;
      ctx.shadowBlur = 8;
      ctx.globalAlpha = 0.85;
      ctx.lineWidth = t.w;
      ctx.beginPath(); ctx.moveTo(t.x, t.y); ctx.lineTo(nx, ny); ctx.stroke();
      t.x = nx; t.y = ny; t.a += (Math.random() - 0.5) * 0.5; t.life -= 1; t.w = Math.max(0.5, t.w * 0.992);
      if (t.life <= 0 || t.x < 0 || t.y < 0 || t.x > W || t.y > H) {
        // A synapse where the pathway ends.
        ctx.fillStyle = t.color; ctx.globalAlpha = 0.9;
        ctx.beginPath(); ctx.arc(t.x, t.y, 2.4, 0, Math.PI * 2); ctx.fill();
        continue;
      }
      next.push(t);
      if (Math.random() < 0.045 && t.depth < 5 && tips.length + next.length < 500) {
        const c = t.depth % 2 ? t.color : COLORS[(COLORS.indexOf(t.color) + 1) % COLORS.length];
        next.push({ ...t, a: t.a + (Math.random() < 0.5 ? -0.6 : 0.6), life: t.life * 0.7, w: t.w * 0.8, color: c, depth: t.depth + 1 });
      }
    }
    tips = next;
  };
  const grow = (x, y) => {
    const seed = sprout(x, y);
    if (calm) { while (tips.length) step(); shroom(seed.x, seed.y); return; }
    const frame = () => {
      for (let k = 0; k < 3 && tips.length; k++) step();
      if (tips.length) return requestAnimationFrame(frame);
      running = false;
    };
    shroom(seed.x, seed.y);
    if (!running) { running = true; requestAnimationFrame(frame); }
    // The mushroom stays on top of its own pathways.
    setTimeout(() => shroom(seed.x, seed.y), 900);
  };
  const plant = () => {
    fit();
    ctx.clearRect(0, 0, W, H);
    tips = [];
    // Two pathways that were already growing before you arrived.
    for (const [fx, fy] of [[0.28, 0.62], [0.7, 0.38]]) {
      const s = sprout(W * fx, H * fy);
      while (tips.length) step();
      shroom(s.x, s.y);
    }
  };
  plant();
  canvas.addEventListener("click", (e) => {
    const r = canvas.getBoundingClientRect();
    grow(e.clientX - r.left, e.clientY - r.top);
  });
  button && button.addEventListener("click", () => grow(W * (0.15 + Math.random() * 0.7), H * (0.2 + Math.random() * 0.6)));
  let resized;
  window.addEventListener("resize", () => {
    clearTimeout(resized);
    resized = setTimeout(() => Math.abs(canvas.getBoundingClientRect().width - W) > 1 && plant(), 200);
  });
})();

/* ── The haze: holo smoke in the elevator shaft ────────────────────────────────
   Puffs drift diagonally along the brand gradient, rise past you as you scroll
   down, take on the colour of the floor you're on and pulse with the beat. */
(function haze() {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext && canvas.getContext("2d");
  if (!ctx) return;
  canvas.className = "haze";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);

  const K = 0.6; // smoke is soft: render at 60% and let the browser scale it up
  const RGB = { cyan: [61, 242, 255], violet: [128, 64, 255], magenta: [255, 79, 192], amber: [255, 179, 71] };
  const FAMILIES = [["cyan", "violet"], ["violet", "magenta"], ["magenta", "amber"], ["amber", "cyan"]];
  // How strongly each colour family shows on each floor: the club lighting.
  const MOOD = {
    D: [1, 0.8, 0.5, 0.3], L: [1, 0.6, 0.4, 0.3], B1: [0.7, 1, 0.6, 0.3], B2: [1, 0.45, 0.25, 0.25],
    B3: [0.9, 0.8, 0.3, 0.25], B4: [0.25, 0.55, 1, 0.75], B5: [0.3, 1, 1, 0.25], B6: [0.3, 0.35, 0.75, 1],
    B7: [0.6, 0.8, 0.45, 0.3], B8: [0.6, 0.6, 0.8, 0.5], B10: [0.7, 0.75, 1, 0.6], X: [0.8, 0.8, 0.8, 0.8],
  };
  const weight = MOOD.D.slice();

  // Each cloud is pre-rendered once: billowy on top, flat underneath, shading from one brand
  // colour to the next across its width. A frame is then only a few drawImage calls.
  const sprite = (family) => {
    const SW = 512, SH = 256, c = document.createElement("canvas");
    c.width = SW;
    c.height = SH;
    const g = c.getContext("2d");
    g.globalCompositeOperation = "lighter";
    const [a, b] = family.map((name) => RGB[name]);
    const n = 26 + Math.floor(Math.random() * 10);
    for (let i = 0; i < n; i++) {
      const t = Math.random() * 2 - 1; // -1..1 across the cloud
      const span = Math.sqrt(1 - t * t); // the cloud is tallest in the middle
      const x = SW / 2 + t * SW * 0.32;
      const y = SH * 0.62 - Math.random() * span * SH * 0.28;
      const rad = SH * (0.1 + Math.random() * 0.14) * (0.6 + span * 0.6);
      const k = (t + 1) / 2;
      const [R, G, B] = a.map((v, j) => Math.round(v + (b[j] - v) * k));
      const grd = g.createRadialGradient(x, y, 0, x, y, rad);
      grd.addColorStop(0, `rgba(${R},${G},${B},0.3)`);
      grd.addColorStop(0.55, `rgba(${R},${G},${B},0.11)`);
      grd.addColorStop(1, `rgba(${R},${G},${B},0)`);
      g.fillStyle = grd;
      g.beginPath();
      g.arc(x, y, rad, 0, Math.PI * 2);
      g.fill();
    }
    return c;
  };
  const sprites = FAMILIES.map((f) => [sprite(f), sprite(f), sprite(f)]);

  let W = 0, H = 0, puffs = [], dust = [], raf = 0, last = 0, lastScroll = window.scrollY;
  const fit = () => {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.ceil(W * K);
    canvas.height = Math.ceil(H * K);
  };
  const build = () => {
    const n = Math.round(Math.min(18, Math.max(8, (W * H) / 85000)));
    puffs = Array.from({ length: n }, (_, i) => ({
      fam: i % 4, img: sprites[i % 4][i % 3],
      size: 340 + Math.random() * 480, x: Math.random() * W, y: Math.random() * H,
      depth: 0.25 + Math.random() * 0.75, vx: 0.06 + Math.random() * 0.12, vy: -(0.04 + Math.random() * 0.08),
      rot: -0.36 + (Math.random() - 0.5) * 0.3, vr: (Math.random() - 0.5) * 0.0004, // tilted along the drift
      alpha: 0.24 + Math.random() * 0.2, phase: Math.random() * Math.PI * 2,
    }));
    dust = Array.from({ length: Math.round(n * 2.5) }, (_, i) => ({
      x: Math.random() * W, y: Math.random() * H, depth: 0.6 + Math.random() * 0.8,
      vx: 0.1 + Math.random() * 0.15, vy: -(0.12 + Math.random() * 0.2),
      phase: Math.random() * Math.PI * 2, speed: 0.0015 + Math.random() * 0.003,
      rgb: RGB[["cyan", "violet", "magenta", "amber"][i % 4]], r: 1.5 + Math.random() * 2.5,
    }));
  };
  const wrap = (p, m) => {
    if (p.x - m > W) p.x -= W + 2 * m; else if (p.x + m < 0) p.x += W + 2 * m;
    if (p.y - m > H) p.y -= H + 2 * m; else if (p.y + m < 0) p.y += H + 2 * m;
  };

  const draw = (now, dt, dy) => {
    ctx.setTransform(K, 0, 0, K, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    const pulse = 1 + club.bass * 0.9;
    for (const p of puffs) {
      p.x += p.vx * dt * (0.5 + p.depth);
      p.y += p.vy * dt * (0.5 + p.depth) - dy * p.depth * 0.5; // far smoke rises slower than the page
      p.rot += p.vr * dt;
      if (Math.abs(p.rot + 0.36) > 0.25) p.vr = -p.vr; // a slow sway, never a spin
      wrap(p, p.size / 2);
      const breathe = 0.8 + 0.2 * Math.sin(now * 0.0005 + p.phase);
      const s = p.size * (1 + club.bass * 0.08 * p.depth);
      ctx.globalAlpha = Math.min(1, p.alpha * weight[p.fam] * breathe * pulse);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.drawImage(p.img, -s / 2, -s / 4, s, s / 2);
      ctx.restore();
    }
    for (const d of dust) {
      d.x += d.vx * dt * d.depth;
      d.y += d.vy * dt * d.depth - dy * d.depth; // close dust can outrun the page
      wrap(d, 8);
      const twinkle = Math.pow(Math.max(0, Math.sin(now * d.speed + d.phase)), 3);
      if (twinkle < 0.02) continue;
      const [R, G, B] = d.rgb;
      ctx.globalAlpha = twinkle * 0.85;
      ctx.fillStyle = `rgb(${R},${G},${B})`;
      ctx.fillRect(d.x - d.r * 2, d.y - 0.6, d.r * 4, 1.2);
      ctx.fillRect(d.x - 0.6, d.y - d.r * 2, 1.2, d.r * 4);
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    if (now - last < 32) return; // ~30 fps is plenty for smoke
    const dt = Math.min(3, (now - last) / 16.7);
    last = now;
    const dy = Math.max(-H / 2, Math.min(H / 2, window.scrollY - lastScroll)); // anchor jumps shouldn't fling the smoke
    lastScroll = window.scrollY;
    const target = MOOD[club.floor] || MOOD.X;
    for (let f = 0; f < 4; f++) weight[f] += (target[f] - weight[f]) * Math.min(1, 0.03 * dt);
    draw(now, dt, dy);
  };

  fit();
  build();
  if (calm) {
    // Reduced motion: one still frame of haze, redrawn only when the window changes.
    draw(0, 0, 0);
    window.addEventListener("resize", () => { fit(); draw(0, 0, 0); });
    return;
  }
  window.addEventListener("resize", fit);
  document.addEventListener("visibilitychange", () => {
    cancelAnimationFrame(raf);
    if (!document.hidden) {
      last = performance.now();
      lastScroll = window.scrollY;
      raf = requestAnimationFrame(tick);
    }
  });
  raf = requestAnimationFrame(tick);
})();
