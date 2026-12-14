// As coordenadas usam as dimensões originais de cada ilustração da app.
const PI = Math.PI,
  T = 2 * PI;
const { sin, cos, max, min, abs } = Math;
const clamp = (x) => min(1, max(0, x)),
  smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const origins = [
  [150, 123, 0.995],
  [128, 120, 1.17],
  [124.5, 144, 0.996],
  [140, 120, 1.15],
];
export function createScene(canvas, i, art) {
  const ctx = canvas.getContext("2d", { alpha: false }),
    [mx, my, scale] = origins[i];
  const layers = new Map();
  function cut(path, subtract = "") {
    const key = path + "|" + subtract;
    if (layers.has(key)) return layers.get(key);
    const c = document.createElement("canvas");
    c.width = art.naturalWidth;
    c.height = art.naturalHeight;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.save();
    if (path) g.clip(new Path2D(path));
    g.drawImage(art, 0, 0);
    g.restore();
    if (subtract) {
      g.globalCompositeOperation = "destination-out";
      g.fill(new Path2D(subtract));
    }
    const frame = g.getImageData(0, 0, c.width, c.height),
      p = frame.data;
    for (let k = 0; k < p.length; k += 4) {
      const pale = Math.min(p[k], p[k + 1], p[k + 2]);
      if (pale >= 251) p[k + 3] = 0;
      else if (pale > 184) {
        const a = (255 - pale) / 71;
        p[k + 3] *= a;
        for (let j = 0; j < 3; j++) p[k + j] = 255 - (255 - p[k + j]) / a;
      }
    }
    g.putImageData(frame, 0, 0);
    layers.set(key, c);
    return c;
  }
  function xf(x, y, r, sx, sy, dx, dy, paint) {
    ctx.save();
    ctx.translate(x + dx, y + dy);
    ctx.rotate(r);
    ctx.scale(sx, sy);
    ctx.translate(-x, -y);
    paint();
    ctx.restore();
  }
  function part(pic, x = 0, y = 0, r = 0, sx = 1, sy = 1, dx = 0, dy = 0) {
    xf(x, y, r, sx, sy, dx, dy, () => ctx.drawImage(pic, 0, 0));
  }
  function fill(col, path) {
    ctx.fillStyle = col;
    ctx.fill(new Path2D(path));
  }
  function stroke(col, w, path) {
    ctx.lineWidth = w;
    ctx.strokeStyle = col;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke(new Path2D(path));
  }
  function dot(x, y, rx, ry, c, angle = 0) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, T);
    ctx.fill();
  }
  function box(x, y, w, h, r, c) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }
  function spark(x, y, r, angle = 0, c = "#ffcf2d") {
    xf(x, y, angle, r, r, 0, 0, () => {
      ctx.translate(x, y);
      fill(c, "M0 -1 Q.1 -.12 1 0 Q.1 .12 0 1 Q-.1 .12 -1 0 Q-.1 -.12 0 -1");
    });
  }
  function meal() {
    box(152, 87, 80, 14, 6, "#ef9d28");
    box(148, 79, 88, 13, 7, "#753820");
    fill("#ffcf2d", "M149 79 H233 L210 89 194 81 177 89 Z");
    box(151, 74, 81, 6, 3, "#f94f46");
    fill(
      "#0b995b",
      "M147 70 Q151 65 166 69 H221 Q234 65 238 72 C234 81 225 71 218 76 S204 73 199 76 S188 80 178 76 S166 80 160 76 S146 80 147 70",
    );
    fill("#ffb51c", "M151 70 C154 36 228 36 233 70Z");
    box(150, 66, 84, 5, 2.5, "#ee9520");
    for (const [x, y, a] of [
      [170, 59, -0.6],
      [181, 54, 0.25],
      [194, 59, -0.2],
      [203, 54, 0.6],
      [216, 61, 0.6],
    ])
      dot(x, y, 2.7, 1.05, "#fff4bf", a);
  }
  function food(t) {
    const p = (t % 2.85) / 2.85;
    const open = ease(clamp(p / 0.265)) - ease(clamp((p - 0.68) / 0.26)),
      hold = sin(p * 2 * PI);
    const tray = cut("M0 101H300V260H0Z"),
      lid = cut("M0 0H300V101H0Z");
    const up = open * (74 + 3 * hold);
    xf(
      150,
      222,
      0,
      1 - 0.142 * open,
      1 - 0.142 * open,
      open * 2.7,
      -open * 4.2,
      () => {
        if (open > 0.001) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(110, 101 - up, 164, up);
          ctx.clip();
          xf(192, 101, 0, 1, 0.68 + 0.32 * open, 0, (1 - open) * 16, meal);
          if (open > 0.8)
            for (let j = 0; j < 3; j++) {
              const f = (p * 3.3 + j * 0.315) % 1;
              const x = 175 + j * 16 + 2 * sin(f * T),
                y = 51 - f * 25;
              ctx.globalAlpha = 0.8 * sin(f * PI) * clamp((open - 0.8) * 5);
              stroke("#d18b50", 2.3, "M" + x + " " + y + "q-5 -4 0 -8t0 -8");
            }
          ctx.restore();
        }
        part(tray);
        part(lid, 192, 101, open * (0.224 + 0.03 * hold), 1, 1, open * 12, -up);
        if (open > 0.62) {
          const k = smooth((open - 0.62) / 0.38);
          spark(128, 57, 9 * k * (0.89 + 0.16 * sin(4 * PI * p)), p * 0.7);
          spark(
            249,
            80,
            6.5 * k * (1 + 0.2 * cos(4 * PI * p)),
            p * 0.52,
            "#44b57c",
          );
        }
      },
    );
  }
  function ride(t) {
    const a = (T * t) / 1.6,
      k = smooth(t / 0.23),
      d = sin(a) * 6.5 * k,
      b = k * (1.6 * sin(a * 4) + 0.65 * sin(a * 8));
    const dust = "M24 171H54L78 203H24Z";
    const tires =
      "M67 173Q93 166 109 188L116 205H65Z M180 190Q195 167 223 173L228 205H183Z";

    const bike = cut("M0 0H257V229H0Z", dust + tires);
    ctx.save();
    ctx.globalAlpha = k;
    box(12, 201, 232, 19, 9.5, "#424653");
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(12, 201, 232, 19, 9.5);
    ctx.clip();
    for (let j = 0; j < 8; j++)
      box(10 + j * 38 - ((t * 222) % 38), 209, 20, 3, 1.5, "#fff");
    ctx.restore();
    for (let j = 0; j < 3; j++) {
      const u = (t * 1.65 + j * 0.32) % 1;
      ctx.globalAlpha = k * 0.92 * sin(u * PI);
      const x = 62 - u * 68,
        y = 81 + j * 28;
      box(
        x,
        y,
        13 + 21 * sin(PI * u),
        2.8,
        1.4,
        j === 1 ? "#44b57c" : "#90c6f5",
      );
    }
    ctx.restore();
    for (let j = 0; j < 2; j++) {
      const x = (j ? 203.8 : 89.8) + d,
        y = 182;
      dot(x, y, 19.3, 19.3, "#333");
      for (let q = 0; q < 3; q++) {
        const r = a * 4 + (q * T) / 3;
        ctx.save();
        ctx.globalAlpha = k;
        dot(
          x + 13.8 * cos(r),
          y + 13.8 * sin(r),
          3.9,
          1.3,
          "#898a8d",
          r + PI / 2,
        );
        ctx.restore();
      }
      dot(x, y, 4.4, 4.4, "#ffcf2d");
      dot(x, y, 3.6, 3.6, "#fff");
    }
    ctx.save();
    ctx.globalAlpha = 1 - k * 0.42;
    part(
      cut(dust),
      75,
      201,
      0,
      1 + 0.19 * k * sin(4 * a),
      1 + 0.21 * k * sin(3 * a),
      d,
      0,
    );
    ctx.restore();
    for (let j = 0; j < 3; j++) {
      const f = (t * 2 + j * 0.32) % 1;
      dot(
        60 - 55 * f + d,
        196 - f * 20,
        4 * (1 - f) * k,
        4 * (1 - f) * k,
        "#90c6f5",
      );
    }
    part(bike, 145, 182, k * 0.013 * sin(2 * a), 1, 1, d, b);
  }

  function walk(t) {
    const a = (T * t) / 1.2,
      k = smooth(t / 0.22),
      s = k * sin(a),
      w = k * cos(a),
      rise = k * sin(a) ** 2;
    const moving = k * (0.5 - 0.5 * cos(a / 2)),
      sway = 3.3 * s;
    const head = cut("M75 15H175V96H142L136 104H113L107 96H75Z");
    const body = cut("M93 111Q113 99 156 107L156 113L155 121V220H94V121Z");
    const left = cut(
      "M19 158L36 148L47 137L83 106L96 112L102 116L100 123L81 143L88 155L94 163V238H16Z",
    );
    const right = cut(
      "M230 154L215 144L163 104L154 111L147 116L149 124L165 143L163 155L156.4 163V238H232Z",
    );
    dot(124, 257, 58 + 5 * moving, 7 + 1.7 * moving, "#e9e9e9");
    xf(
      124,
      255,
      0,
      1 + 0.055 * moving,
      1 + 0.055 * moving,
      0,
      1 * moving,
      () => {
        function foot(side) {
          const cx = side > 0 ? 139.5 : 110.5;
          const phase = side * w,
            up = max(0, -s * side),
            stretch = phase * 0.12;
          const ankle = 247 + phase * 8 - 13 * up,
            walkX = 2.3 * side * phase + sway * 0.22;
          const leg = side === 1 ? "#4d2a22" : "#6e381f";
          xf(cx, 208, -walkX / 39, 1 + stretch * 0.5, 1, 0, 0, () => {
            box(cx - 11.4, 207, 22.8, ankle - 202, 9, leg);
            xf(
              cx,
              ankle,
              -side * up * 0.18,
              1 + stretch,
              1 + stretch * 1.5,
              0,
              0,
              () => {
                box(cx - 16.6, ankle - 9, 33.2, 18, 6, "#170f14");
                box(cx - 11.4, ankle - 18, 22.8, 20, 10, leg);
              },
            );
          });
        }
        foot(w < 0 ? 1 : -1);
        foot(w < 0 ? -1 : 1);
        xf(124, 203, s * 0.025, 1, 1, sway, -rise * 4, () => {
          box(92.5, 120, 64, 99, 1, "#0acf83");
          part(body);
          function carry(side, pic) {
            const gain = -side * w,
              shoulder = 124.5 + side * 32;
            dot(shoulder, 119, 8.25, 7.6, "#6e381f");
            const drag = sin(a - 0.62) * k;
            part(
              pic,
              shoulder,
              119,
              drag * 0.062 - side * 0.032 * k,
              1 + gain * 0.09,
              1 + gain * 0.077,
              0,
              -gain * 2,
            );
          }
          carry(-1, left);
          carry(1, right);
          box(116, 89, 17, 17, 5, "#6e381f");
          part(head, 124.5, 96, -0.05 * s, 1, 1, -s, -1 * rise);
        });
      },
    );
    spark(43, 71, 6.7 + 1.9 * s, 0.4 * s);
    spark(201, 46, 8.7 + 2.4 * w, -0.36 * s);
    dot(36, 108, 2.7 + w, 2.7 + w, "#ffe494");
    dot(213, 85, 3.5 - s, 3.5 - s, "#ffe494");
  }
  function dance(t) {
    const a = (T * t) / 1.28,
      k = smooth(t / 0.2),
      beat = sin(a) * k,
      swing = cos(a) * k;
    const m = -9 * beat,
      n = 8 * beat,
      h = -10 * k * sin(a) ** 2,
      l = -9 * k * cos(a) ** 2;
    const clothes = cut(
      "M50 123Q57 88 71 67 Q81 62 99 71L110 79Q119 81 112 109L109 110L89 107L85 125L81 127Z",
    );
    const hisHead = cut("M97 71L104 68L99 38H133V76L117 74L110 81Z");
    const hisHand = cut("M42 22H81L71 67L71 89L43 91Z");
    const shorts = cut(
      "M51 121Q62 118 83 125L90 123L118 128Q148 143 106 191L92 186L81 172L71 178L56 166L54 152L67 145L49 130Z",
    );
    const shoeL = cut("M44 174L60 164L71 178L67 205H42Z");
    const shoeR = cut("M78 198L91 183L105 190L114 206V214L92 209L80 204Z");
    const hair = cut("M153 37H221L224 86L187 76L184 85L174 86L173 77L154 75Z");
    const dress = cut(
      "M155 109L171 81L184 79Q197 67 225 83L209 110L232 140V152H191L177 145L160 136L179 117L176 116Z",
    );
    const herHand = cut(
      "M203 103L219 86L240 56H262V88L233 98Q229 122 211 119Z",
    );
    const legR = cut(
      "M168 145L181 150L193 153L211 166L233 164L231 205L195 184L170 160Z",
    );
    const legL = cut(
      "M160 135L174 143L177 149L170 157L158 189L164 206L132 214L121 211L134 186L144 155Z",
    );
    const centerX = 140 + beat * 9,
      centerY = 117 - swing * 8 - 8 * abs(beat);
    dot(98 + m * 0.4, 213.4, 12.3 + 2 * swing, 2.35, "#333");
    dot(144 + n * 0.4, 213.4, 12.3 - 2 * swing, 2.35, "#333");
    // Os dois pulsos seguem o mesmo ponto. O par mantém as mãos unidas.
    const hand = "#6e381f";
    stroke(
      hand,
      14.6,
      "M" +
        (169 + n) +
        " " +
        (106 + l) +
        "L" +
        (170 + n) +
        " " +
        (125 + l) +
        "Q" +
        (157 + n) +
        " " +
        (119 + l) +
        " " +
        centerX +
        " " +
        centerY,
    );
    dot(centerX + 2, centerY, 8, 6.5, hand, 0.5);
    xf(167, 137, 0.07 * beat, 1, 1, n, l, () => {
      part(legR, 176, 150, -0.34 * beat, 1, 1, -2, -1);
      dot(172, 148, 12.6, 10.4, hand);
      part(legL, 171, 144, 0.17 * swing, 1, 1 - l / 72, 0, -1);
      dot(177, 123, 6, 5, hand);
      dot(212, 109, 9, 9, "#170f14");
      part(herHand, 212, 108, -0.24 * swing, 1, 1);
      dot(182, 80, 6.5, 7, hand);
      part(dress);
      part(hair, 182, 81, -0.12 * beat, 1, 1, 0, 0);
    });
    xf(92, 127, -0.092 * beat, 1, 1, m, h, () => {
      part(shoeL, 65, 173, 0.47 * beat, 1, 1, 1, -2);
      part(shoeR, 97, 187, 0.28 * swing, 1, 1 - h / 28, -1, -2);
      part(shorts);
      dot(69, 79, 7, 9, hand);
      part(hisHand, 69, 78, 0.32 * swing);
      dot(104, 75, 6, 5, hand);
      fill("#f94f46", "M74 115L87 114L86 127L74 124Z");
      part(clothes);
      part(hisHead, 108, 76, 0.135 * beat);
    });
    ctx.save();
    ctx.lineJoin = "round";
    stroke(
      hand,
      17.8,
      "M" +
        (97 + m) +
        " " +
        (112 + h) +
        "L" +
        (95 + m) +
        " " +
        (120 + h) +
        "Q" +
        (104 + m) +
        " " +
        (128 + h) +
        " " +
        (centerX - 5) +
        " " +
        centerY,
    );
    ctx.restore();
    dot(centerX - 6, centerY + 1, 8.7, 7.2, hand, -0.33);
    stroke(
      "#4d2a22",
      1.2,
      "M" + (centerX - 2) + " " + (centerY - 4) + "q5 4 4 8",
    );
    const bits = [
      [36, 106, "#90c6f5"],
      [90, 38, "#ffcf2d"],
      [135, 94, "#ffcf2d"],
      [203, 42, "#90c6f5"],
      [237, 127, "#44b57c"],
      [249, 97, "#90c6f5"],
    ];
    bits.forEach(([x, y, c], j) => {
      xf(
        x,
        y,
        1.3 * swing * (j % 2 ? 1 : -1),
        1,
        1,
        4 * sin(a + j) * k,
        6 * cos(a + j) * k,
        () => {
          stroke(
            c,
            1.65,
            "M" + (x - 4) + " " + (y + 1) + "q-2 5 3 0t4 -1t3 -2",
          );
        },
      );
    });
  }
  const movement = [food, ride, walk, dance][i];
  return function draw(t) {
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, 320, 320);
    ctx.translate(160, 160);
    ctx.scale(scale, scale);
    ctx.translate(-mx, -my);
    if (t == null) {
      ctx.drawImage(art, 0, 0);
      return;
    }
    movement(t);
  };
}
