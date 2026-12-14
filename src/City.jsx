import { useEffect, useRef } from "react";
import { curveCatmullRom, line } from "d3-shape";
import { services } from "./content";
import { createScene } from "./serviceMotion";

// Cada ecrã usa uma única curva, do centro da iComida até ao iEvento.
const curve = line().curve(curveCatmullRom);
const routes = {
  wide: {
    viewBox: "0 0 1110 548",
    path: curve([
      [94, 152],
      [32, 201],
      [10, 246],
      [26, 287],
      [63, 308],
      [136, 318],
      [178, 348],
      [256, 404],
      [236, 337],
      [248, 296],
      [292, 263],
      [355, 247],
      [427, 250],
      [478, 239],
      [531, 189],
      [603, 178],
      [684, 249],
      [723, 294],
      [765, 422],
    ]),
  },
  narrow: {
    viewBox: "0 0 380 360",
    path: curve([
      [57, 103],
      [13, 138],
      [15, 183],
      [42, 205],
      [53, 246],
      [103, 276],
      [81, 224],
      [94, 180],
      [132, 156],
      [174, 146],
      [192, 120],
      [243, 114],
      [213, 163],
      [221, 199],
      [215, 245],
      [269, 279],
    ]),
  },
};

function Connections() {
  const ref = useRef(null);
  useEffect(() => {
    const layer = ref.current;
    const observer = new IntersectionObserver(([entry]) => {
      layer.toggleAttribute("data-visible", entry.isIntersecting);
    });
    observer.observe(layer);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className="connectors" aria-hidden="true">
      {Object.entries(routes).map(([size, { viewBox, path }]) => (
        <svg key={size} className={"route-" + size} viewBox={viewBox}>
          <path d={path} />
        </svg>
      ))}
    </div>
  );
}

// Pequena explosão de confetes sincronizada com os passos do par.
function confetti(canvas) {
  const context = canvas.getContext("2d");
  const colours = [
    "#44b57c",
    "#ffcf2d",
    "#f94f46",
    "#28b471",
    "#44b57c",
    "#f94f46",
  ];
  return (t) => {
    context.clearRect(0, 0, 460, 460);
    const power = Math.min(t * 4, 1);
    for (let i = 0; i < 13; i++) {
      const angle = 2.87 + i * 0.273;
      const r = 132 + power * (58 + 24 * Math.sin(t * 4 + i * 43));
      context.save();
      context.globalAlpha = power;
      context.translate(230 + Math.cos(angle) * r, 230 + Math.sin(angle) * r);
      context.rotate(angle + 0.52 * Math.cos(t * 5 + i));
      context.strokeStyle = colours[i % colours.length];
      context.lineWidth = 7;
      context.beginPath();
      context.moveTo(-10, 0);
      context.quadraticCurveTo(0, Math.cos(i + t * 3) * 10, 11, 0);
      context.stroke();
      context.restore();
    }
  };
}
function Stop({ service, index, openService }) {
  const control = useRef(null),
    image = useRef(null),
    canvas = useRef(null),
    sparks = useRef(null);
  useEffect(() => {
    const button = control.current;
    const drawing = canvas.current;
    const original = image.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = window.matchMedia(
      "(any-hover: hover) and (any-pointer: fine)",
    );
    let id, draw, start;
    const burst = sparks.current && confetti(sparks.current);
    function step(now) {
      const elapsed = Math.max(0, (now - start) / 1000);
      draw(elapsed);
      burst?.(elapsed);
      id = requestAnimationFrame(step);
    }
    function stop() {
      cancelAnimationFrame(id);
      button.removeAttribute("data-moving");
    }
    function begin(event) {
      if (
        event.pointerType !== "mouse" ||
        reduced.matches ||
        !pointer.matches ||
        !original.naturalWidth
      )
        return;
      stop();
      draw ??= createScene(drawing, index, original);
      start = performance.now();
      step(start);
      button.dataset.moving = "";
    }
    const events = [
      [button, "pointerenter", begin],
      [button, "pointerleave", stop],
      [button, "pointercancel", stop],
      [button, "click", stop],
      [window, "blur", stop],
      [document, "visibilitychange", stop],
      [reduced, "change", stop],
    ];
    events.forEach(([node, type, fn]) => node.addEventListener(type, fn));
    return () => {
      events.forEach(([node, type, fn]) => node.removeEventListener(type, fn));
      stop();
    };
  }, [index]);
  return (
    <button
      ref={control}
      className={"stop stop-" + service.scene}
      onClick={() => openService(service)}
      aria-haspopup="dialog"
    >
      {service.name === "iEvento" && (
        <canvas
          className="confetti"
          ref={sparks}
          width="460"
          height="460"
          aria-hidden="true"
        />
      )}
      <span className="medallion">
        <img alt="" ref={image} src={"/servicos/" + service.name + ".png"} />
        <canvas ref={canvas} width="640" height="640" aria-hidden="true" />
      </span>
      <span className="stop-label">{service.name}</span>
    </button>
  );
}

export function City({ openService }) {
  return (
    <section className="explore" id="servicos" aria-labelledby="title">
      <div className="headline">
        <h1 id="title">
          <span>Bissau</span> na tua mão.
        </h1>
        <p>Escolhe um serviço para começar.</p>
      </div>
      <div className="city">
        <Connections />
        {services.map(({ scene }) => (
          <img
            key={scene}
            className={"art art-" + scene}
            src={"/cidade/" + scene + ".webp"}
            alt=""
          />
        ))}
        {services.map((service, i) => (
          <Stop
            key={service.name}
            service={service}
            index={i}
            openService={openService}
          />
        ))}
      </div>
    </section>
  );
}
