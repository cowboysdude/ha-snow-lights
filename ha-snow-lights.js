/*
 * HA Snow & Lights  (ha-snow-lights.js)  by cowboysdude
 * https://github.com/cowboysdude/ha-snow-lights
 *
 * Gentle falling snow over your Home Assistant dashboards that piles up along
 * the bottom and sides, plus twinkling Christmas lights under the top menu.
 * Comes on and goes off by itself every year (default Nov 25 - Jan 2).
 *
 * SETTINGS: add them to the end of the resource URL, for example
 *   /local/ha-snow-lights.js?start=12-01&end=01-06&lights=false
 * See the README for every option.
 */
const HA_SNOW_DEFAULTS = {
  start: "11-25",               // first day of the season (MM-DD)
  end: "01-02",                 // last day of the season (MM-DD)
  switch: "input_boolean.snow", // optional on/off helper (leave as is if you don't have one)
  flakes: 90,                   // number of snowflakes on a big screen (phones get half)
  speed: 1,                     // 0.5 = half as fast, 2 = twice as fast
  size: 1,                      // flake size, 1.5 = bigger flakes
  piles: true,                  // snow piles up at the bottom and sides
  pile_height: 44,              // MAX height of the bottom drift in pixels - it stops growing here
  side_height: 18,              // MAX thickness of the side banks in pixels
  lights: true,                 // Christmas lights under the top menu
  lights_offset: 0,             // move the lights down (+) or up (-) in pixels
};

const HA_SNOW_SETTINGS = (() => {
  const cfg = Object.assign({}, HA_SNOW_DEFAULTS);
  try {
    const q = new URL(import.meta.url).searchParams;
    for (const [k, v] of q.entries()) {
      if (!(k in cfg)) continue;
      const d = HA_SNOW_DEFAULTS[k];
      cfg[k] = typeof d === "boolean" ? !/^(false|0|no|off)$/i.test(v)
             : typeof d === "number" ? (isNaN(parseFloat(v)) ? d : parseFloat(v))
             : v;
    }
  } catch (e) { /* use defaults */ }
  return cfg;
})();

(() => {
  const S = HA_SNOW_SETTINGS;
  const mmdd = (t) => { const [m, d] = String(t).split(/[-/]/).map(Number); return m * 100 + d; };
  function inSeason(now = new Date()) {
    const cur = (now.getMonth() + 1) * 100 + now.getDate();
    const s = mmdd(S.start), e = mmdd(S.end);
    return s <= e ? cur >= s && cur <= e : cur >= s || cur <= e;
  }
  const SWITCH = S.switch;
  const SMALL = window.innerWidth < 700;
  const FLAKES = Math.max(5, Math.round(SMALL ? S.flakes / 2 : S.flakes));
  const MAX_BOTTOM = SMALL ? S.pile_height * 0.6 : S.pile_height; // tallest bottom drift (px)
  const MAX_SIDE = SMALL ? S.side_height * 0.55 : S.side_height; // thickest side banks (px)
  const BIN = 4;                      // pile resolution (px)

  if (window.__haSnowLights) return;
  window.__haSnowLights = true;

  const canvas = document.createElement("canvas");
  canvas.id = "ha-snow-lights";
  canvas.style.cssText =
    "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999;";
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, flakes = [], running = false, attached = false;
  let bottom = [], left = [], right = [];

  function size() {
    const dpr = window.devicePixelRatio || 1;
    const newW = window.innerWidth, newH = window.innerHeight;
    if (newW !== W || newH !== H) {
      W = newW; H = newH;
      bottom = new Array(Math.ceil(W / BIN) + 1).fill(0);
      left = new Array(Math.ceil(H / BIN) + 1).fill(0);
      right = new Array(Math.ceil(H / BIN) + 1).fill(0);
    }
    canvas.width = W * dpr; canvas.height = H * dpr;
    buildBulbs();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function flake(top) {
    const r = (Math.random() * 3.2 + 1.2) * S.size;
    return {
      x: Math.random() * W,
      y: top ? -10 : Math.random() * H,
      r,
      vy: (r / S.size * 0.35 + Math.random() * 0.4) * 0.45 * S.speed,
      drift: Math.random() * Math.PI * 2,
      sway: Math.random() * 0.6 + 0.2,
      a: Math.random() * 0.5 + 0.45,
    };
  }

  // add snow to a pile around index i, spread to neighbours so it mounds
  function deposit(arr, i, amt, max) {
    const spread = [[0, 1], [1, 0.6], [-1, 0.6], [2, 0.3], [-2, 0.3], [3, 0.12], [-3, 0.12]];
    for (const [d, k] of spread) {
      const j = i + d;
      if (j >= 0 && j < arr.length) arr[j] = Math.min(max, arr[j] + amt * k);
    }
  }

  // side drifts are thicker near the floor, like real snow banks
  function sideMax(y) {
    return MAX_SIDE * (0.25 + 0.75 * Math.pow(y / H, 2));
  }

  function step(f) {
    f.drift += 0.006 * S.speed;
    f.y += f.vy;
    f.x += Math.sin(f.drift) * f.sway * 0.5;

    // landed on the bottom drift?
    const bi = Math.max(0, Math.min(bottom.length - 1, Math.round(f.x / BIN)));
    if (f.y + f.r >= H - bottom[bi]) {
      if (S.piles) deposit(bottom, bi, f.r * 0.5, MAX_BOTTOM);
      Object.assign(f, flake(true));
      return;
    }
    // brushed the left or right edge? some of it sticks
    const si = Math.max(0, Math.min(left.length - 1, Math.round(f.y / BIN)));
    if (!S.piles) { if (f.x > W + 10) f.x = -10; if (f.x < -10) f.x = W + 10; return; }
    if (f.x - f.r <= left[si] + 2) {
      if (Math.random() < 0.5) {
        deposit(left, si, f.r * 0.6, sideMax(f.y));
        Object.assign(f, flake(true));
        return;
      }
      f.x = left[si] + f.r + 3;
    }
    if (f.x + f.r >= W - right[si] - 2) {
      if (Math.random() < 0.5) {
        deposit(right, si, f.r * 0.6, sideMax(f.y));
        Object.assign(f, flake(true));
        return;
      }
      f.x = W - right[si] - f.r - 3;
    }
  }

  function drawPiles() {
    const grad = ctx.createLinearGradient(0, H - MAX_BOTTOM, 0, H);
    grad.addColorStop(0, "rgba(255,255,255,0.95)");
    grad.addColorStop(1, "rgba(215,230,245,0.95)");

    // bottom drift
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let i = 0; i < bottom.length; i++) ctx.lineTo(i * BIN, H - bottom[i]);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.shadowColor = "rgba(180,210,255,0.6)";
    ctx.shadowBlur = 6;
    ctx.fill();

    // left bank
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let i = 0; i < left.length; i++) ctx.lineTo(left[i], i * BIN);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fillStyle = "rgba(240,246,252,0.92)";
    ctx.fill();

    // right bank
    ctx.beginPath();
    ctx.moveTo(W, 0);
    for (let i = 0; i < right.length; i++) ctx.lineTo(W - right[i], i * BIN);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
  }


  // ---------- Christmas lights across the top, under the menu ----------
  const COLORS = ["#ff2a2a", "#2bd94a", "#2b8bff", "#ffd21f", "#ff7a1a", "#d14bff"];
  const SPAN = SMALL ? 110 : 150;     // distance between hooks (px)
  const GAP = SMALL ? 26 : 34;        // distance between bulbs (px)
  const SAG = SMALL ? 12 : 16;        // how much the wire droops (px)
  let bulbs = [];

  function headerHeight() {
    const v = getComputedStyle(document.documentElement).getPropertyValue("--header-height");
    const n = parseInt(v, 10);
    return (isNaN(n) ? 56 : n) + S.lights_offset;
  }
  function wireY(x, top) {
    const f = (x % SPAN) / SPAN;
    return top + 4 + SAG * Math.sin(Math.PI * f);
  }
  function buildBulbs() {
    bulbs = [];
    let k = 0;
    for (let x = GAP / 2; x < W; x += GAP) {
      bulbs.push({ x, c: COLORS[k % COLORS.length], ph: Math.random() * Math.PI * 2, sp: 0.6 + Math.random() * 1.2 });
      k++;
    }
  }
  function hexA(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a.toFixed(3)})`;
  }
  function drawLights(t) {
    const top = headerHeight();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#1d3b1f";
    ctx.beginPath();
    for (let x = 0; x <= W; x += 3) {
      const y = wireY(x, top);
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    for (const b of bulbs) {
      const y = wireY(b.x, top);
      const slope = (wireY(b.x + 1, top) - wireY(b.x - 1, top)) / 2;
      const glow = 0.55 + 0.45 * Math.sin(t * 0.002 * b.sp + b.ph);
      ctx.save();
      ctx.translate(b.x, y);
      ctx.rotate(Math.atan(slope) * 0.8);
      const g = ctx.createRadialGradient(0, 12, 0, 0, 12, 20);
      g.addColorStop(0, hexA(b.c, 0.55 * glow));
      g.addColorStop(1, hexA(b.c, 0));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 12, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#2c4a2e";
      ctx.fillRect(-3.5, 0, 7, 5);
      ctx.beginPath();
      ctx.ellipse(0, 12, 5.5, 8.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = hexA(b.c, 0.55 + 0.45 * glow);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(-1.8, 9, 1.4, 3, 0, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${0.35 + 0.4 * glow})`;
      ctx.fill();
      ctx.restore();
    }
  }

  function frame(t) {
    if (!running) return;
    ctx.clearRect(0, 0, W, H);
    for (const f of flakes) {
      step(f);
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${f.a})`;
      ctx.shadowColor = "rgba(255,255,255,0.8)";
      ctx.shadowBlur = f.r * 2;
      ctx.fill();
    }
    if (S.piles) drawPiles();
    if (S.lights) drawLights(t || performance.now());
    requestAnimationFrame(frame);
  }

  function start() {
    if (running) return;
    if (!attached) { document.body.appendChild(canvas); attached = true; }
    size();
    if (!flakes.length) flakes = Array.from({ length: FLAKES }, () => flake(false));
    canvas.style.display = "block";
    running = true;
    requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
    canvas.style.display = "none";
  }
  function wanted() {
    if (!inSeason()) return false;
    if (document.hidden) return false;
    const ha = document.querySelector("home-assistant");
    const st = ha && ha.hass && ha.hass.states && ha.hass.states[SWITCH];
    return !st || st.state === "on"; // no switch found = on
  }
  function check() {
    wanted() ? start() : stop();
  }

  window.addEventListener("resize", size);
  document.addEventListener("visibilitychange", check);
  setInterval(check, 3000);
  check();
})();
