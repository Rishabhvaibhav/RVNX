// The view in setup: RVNX Neural Command OS canvas. One number, the height,
// drives the climb from deep obsidian-plum through pinkish-orange to daylight.
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const css = (c, a = 1) => `rgba(${c.map(Math.round)},${a})`;
const smooth = (from, to, x) => {
  const t = Math.max(0, Math.min(1, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
// Top, middle, horizon, and nearest ribbon ink for each phase of the climb.
const light = [
  ["#12081a", "#261030", "#6e2545", "#14091c"],
  ["#210d2b", "#4c1b47", "#f89880", "#190b22"],
  ["#4b1d52", "#9e3e68", "#fff0ec", "#2d1138"],
].map((row) => row.map(hex));
const rows = [
  [292, 150, 0.011, 3],
  [342, 140, 0.0125, 41],
  [396, 128, 0.0105, 87],
  [462, 112, 0.0095, 133],
  [540, 96, 0.008, 211],
].map(([y, tall, rate, seed]) => ({
  y,
  tall,
  heights: Array.from({ length: 241 }, (_, i) => ridge(i * 3 * rate, seed)),
}));
const nodes = Array.from({ length: 42 }, (_, i) => ({
  x: hash(i + 3) * 720,
  y: 40 + hash(i + 71) * 380,
  r: 1.2 + hash(i + 149) * 2.2,
  vx: (hash(i + 211) - 0.5) * 6,
  vy: (hash(i + 277) - 0.5) * 4,
  cyan: hash(i + 313) > 0.45,
}));
class Sky {
  constructor(canvas) {
    this.canvas = canvas;
    this.height = this.target = 0;
    this.still = matchMedia("(prefers-reduced-motion: reduce)");
    this.last = 0;
    document.addEventListener("visibilitychange", () => this.run());
  }
  climb(to) {
    this.from = this.height;
    this.target = to;
    this.began = performance.now();
    this.run();
  }
  run() {
    if (this.frame || document.hidden) return;
    const step = (time) => {
      this.frame = null;
      if (document.hidden) return;
      // 30 frames a second is enough for the neural grid and constellation.
      if (time - this.last > 30) {
        this.last = time;
        const t = this.still.matches
          ? 1
          : Math.min(1, (time - (this.began ?? 0)) / 1400);
        const ease = 1 - (1 - t) ** 3;
        this.height =
          (this.from ?? 0) + (this.target - (this.from ?? 0)) * ease;
        this.draw(this.still.matches ? 52000 : time);
        if (this.still.matches) return;
      }
      this.frame = requestAnimationFrame(step);
    };
    this.frame = requestAnimationFrame(step);
  }
  draw(time) {
    const { canvas, height: up } = this;
    const ratio = Math.min(2, devicePixelRatio) || 1;
    const width = Math.round(720 * ratio);
    if (canvas.width !== width) {
      canvas.width = width;
      canvas.height = Math.round(596 * ratio);
    }
    const c = canvas.getContext("2d");
    const half = up < 0.5 ? 0 : 1;
    const t = (up - half * 0.5) / 0.5;
    const [top, middle, horizon, ink] = light[half].map((color, i) =>
      mix(color, light[half + 1][i], t),
    );
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    let g = c.createLinearGradient(0, 0, 0, 480);
    g.addColorStop(0, css(top));
    g.addColorStop(0.55, css(middle));
    g.addColorStop(1, css(horizon));
    c.fillStyle = g;
    c.fillRect(0, 0, 720, 600);
    // Perspective neural grid.
    const gridAlpha = (1 - smooth(0.75, 1, up)) * 0.14;
    if (gridAlpha > 0.01) {
      c.strokeStyle = `rgba(139,92,246,${gridAlpha})`;
      c.lineWidth = 1;
      for (let i = 0; i <= 12; i++) {
        const x = i * 60;
        c.beginPath();
        c.moveTo(360 + (x - 360) * 0.35, 220);
        c.lineTo(x * 1.4 - 144, 600);
        c.stroke();
      }
      for (let r = 0; r < 8; r++) {
        const y = 240 + Math.pow(r / 7, 1.7) * 340;
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(720, y);
        c.stroke();
      }
    }
    // Ambient cyan and violet neural aura.
    g = c.createRadialGradient(
      520,
      310 - up * 70,
      0,
      520,
      310 - up * 70,
      400,
    );
    g.addColorStop(0, css(mix(horizon, [34, 211, 238], 0.45), 0.38));
    g.addColorStop(1, css(horSafe(horizon), 0));
    c.fillStyle = g;
    c.fillRect(0, 0, 720, 600);
    // Synaptic constellation nodes and connections.
    const nodeAlpha = 1 - smooth(0.7, 0.98, up);
    if (nodeAlpha > 0.01) {
      const pts = nodes.map((n, i) => ({
        x: (n.x + (time / 1000) * n.vx + 720) % 720,
        y: n.y + Math.sin(time / 1800 + i) * 8 + up * 45,
        r: n.r,
        cyan: n.cyan,
      }));
      c.lineWidth = 0.8;
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x;
          const dy = pts[i].y - pts[j].y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 9500) {
            const a = (1 - d2 / 9500) * 0.24 * nodeAlpha;
            c.strokeStyle = pts[i].cyan
              ? `rgba(34,211,238,${a})`
              : `rgba(167,139,250,${a})`;
            c.beginPath();
            c.moveTo(pts[i].x, pts[i].y);
            c.lineTo(pts[j].x, pts[j].y);
            c.stroke();
          }
        }
      }
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const pulse = 0.65 + 0.35 * Math.sin(time / 900 + i);
        c.fillStyle = p.cyan
          ? `rgba(103,232,249,${0.75 * nodeAlpha * pulse})`
          : `rgba(196,181,253,${0.65 * nodeAlpha * pulse})`;
        c.beginPath();
        c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        c.fill();
      }
    }
    // Layered neural signal ribbons.
    const fall = smooth(0.68, 1, up);
    for (const [depth, row] of rows.entries()) {
      const y = row.y + up * 24 * depth + fall * (120 + depth * 95);
      const color = mix(
        mix(horizon, middle, 0.35),
        ink,
        [0.22, 0.45, 0.66, 0.84, 0.97][depth],
      );
      c.beginPath();
      c.moveTo(0, 600);
      for (let i = 0; i <= 240; i++) {
        const x = i * 3;
        const waveMod =
          Math.sin(i * 0.045 + time / (1500 - depth * 180) + depth * 1.4) *
          (12 + depth * 4);
        c.lineTo(x, y - (row.heights[i] - 0.45) * row.tall * 0.55 - waveMod);
      }
      c.lineTo(720, 600);
      c.closePath();
      g = c.createLinearGradient(0, y - 80, 0, y + 130);
      g.addColorStop(0, css(color));
      g.addColorStop(
        1,
        css(mix(color, horizon, depth < 4 ? 0.38 - depth * 0.08 : 0)),
      );
      c.fillStyle = g;
      c.fill();
      c.strokeStyle =
        depth % 2 === 0
          ? `rgba(34,211,238,${0.38 - depth * 0.06})`
          : `rgba(167,139,250,${0.34 - depth * 0.05})`;
      c.lineWidth = 1.2;
      c.stroke();
    }
    // Luminous lavender-ice zenith glow on the ready screen.
    const cover = smooth(0.66, 0.98, up);
    if (cover <= 0) return;
    g = c.createRadialGradient(360, 460, 20, 360, 460, 480);
    g.addColorStop(0, `rgba(240,238,255,${0.95 * cover})`);
    g.addColorStop(0.55, `rgba(224,231,255,${0.86 * cover})`);
    g.addColorStop(1, `rgba(196,181,253,${0.4 * cover})`);
    c.fillStyle = g;
    c.fillRect(0, 0, 720, 600);
    g = c.createLinearGradient(0, 360, 0, 600);
    g.addColorStop(0, "rgba(240,238,255,0)");
    g.addColorStop(1, `rgba(240,238,255,${0.98 * cover})`);
    c.fillStyle = g;
    c.fillRect(0, 360, 720, 240);
  }
}
function horSafe(color) {
  return color;
}
