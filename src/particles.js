export function particulas(canvas) {
  const ctx = canvas.getContext("2d"),
    tau = Math.PI * 2;
  const W = 700,
    H = 788;
  canvas.width = W;
  canvas.height = H;
  let state = 7477;
  const rand = () =>
    (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
  const pts = Array.from({ length: 660 }, (_, i) => ({
    a: rand() * tau,
    f: rand(),
    z: rand(),
    r: rand(),
    v: 0.38 + rand() * 0.46,
    j: rand() * tau,
    arm: i % 3,
    sign: i % 2 ? 1 : -1,
  }));
  const cols = ["#44B57C", "#66DCA3", "#ffffff", "#bcffda"];
  const halos = cols.map((col) => {
    const p = document.createElement("canvas");
    p.width = p.height = 52;
    const b = p.getContext("2d"),
      g = b.createRadialGradient(26, 26, 0, 26, 26, 26);
    g.addColorStop(0, col + "EE");
    g.addColorStop(0.15, col + "75");
    g.addColorStop(0.5, col + "1C");
    g.addColorStop(1, col + "00");
    b.fillStyle = g;
    b.fillRect(0, 0, 52, 52);
    return p;
  });
  return function draw(t, power, x = 0, y = 0) {
    ctx.clearRect(0, 0, W, H);
    if (power < 0.002) return;
    const k = 1 - Math.pow(1 - power, 3),
      fade = power ** 0.82;
    ctx.globalCompositeOperation = "lighter";
    for (const p of pts) {
      const theta = p.a + t * p.v * 0.64;
      const wave = t * 0.93 + (p.arm * tau) / 3;
      const far = (p.f - 0.49) * (0.34 + 0.16 * Math.sin(t + p.j));
      const spread = (0.56 + 0.44 * k) * (1 + far);
      const radx =
        218 +
        30 * Math.sin(3 * theta + wave) +
        13 * Math.sin(p.j + t * 0.93) +
        35 * (p.z - 0.5);
      const rady = 317 + 26 * Math.cos(3 * theta + wave) + 15 * (p.z - 0.5);
      const px =
        350 +
        Math.cos(theta) * radx * spread +
        15 * x * (p.z + 0.5) +
        Math.sin(2 * theta + p.j + t) * 9;
      const py =
        382 +
        Math.sin(theta) * rady * spread +
        17 * y * p.z +
        8 * Math.sin(t + p.j);
      const sides = Math.min(
        1,
        (W - px) / 90,
        px / 90,
        py / 54,
        (H - 30 - py) / 54,
      );
      if (sides <= 0 || (Math.abs(px - 350) < 143 && Math.abs(py - 382) < 286))
        continue;
      const pulse = 0.61 + 0.39 * Math.sin(2.5 * t + p.j * 5);
      const a = Math.min(
        1,
        sides * (0.22 + 0.78 * p.z) * (0.48 + pulse * 0.66) * fade,
      );
      const r =
        (0.68 + 1.53 * Math.pow(p.r, 4) + 0.34 * pulse) * (0.85 + 0.33 * p.z);
      const tone = p.j < 0.85 ? 2 : p.j < 1.35 ? 3 : p.j < 3.3 ? 1 : 0;
      if (r > 1.19) {
        const b = r * 6.4;
        ctx.globalAlpha = 0.58 * a;
        ctx.drawImage(halos[tone], px - b, py - b, 2 * b, 2 * b);
      }
      ctx.globalAlpha = a;
      ctx.fillStyle = cols[tone];
      ctx.beginPath();
      ctx.arc(px, py, r, 0, tau);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  };
}
