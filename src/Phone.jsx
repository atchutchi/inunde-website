import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "@phosphor-icons/react";
import { particulas } from "./particles";

const reduceMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)");
function useParticles(device, canvas) {
  useEffect(() => {
    const phone = device.current,
      effect = canvas.current;
    const draw = particulas(effect);
    const desktop = window.matchMedia(
      "(min-width: 901px) and (any-hover: hover)",
    );
    const reduced = reduceMotion();
    let t = 0,
      power = 0,
      x = 0,
      y = 0,
      id,
      previous,
      active = false;
    function step(now) {
      const dt = Math.min(0.06, (now - previous) / 1000);
      previous = now;
      t += dt;
      power = Math.min(1, Math.max(0, power + (active ? 2.5 : -1.7) * dt));
      draw(t, power, x, y);
      id = active || power > 0 ? requestAnimationFrame(step) : null;
    }
    function move(e) {
      if (!desktop.matches || reduced.matches || e.pointerType !== "mouse")
        return;
      const rect = phone.getBoundingClientRect();
      x = ((e.clientX - rect.left) * 2) / rect.width - 1;
      y = ((e.clientY - rect.top) * 2) / rect.height - 1;
      active = true;
      if (!id) {
        previous = performance.now();
        id = requestAnimationFrame(step);
      }
    }
    function leave() {
      active = false;
    }
    function reset() {
      leave();
      cancelAnimationFrame(id);
      id = null;
      power = 0;
      draw(0, 0);
    }
    const events = [
      [phone, "pointerenter", move],
      [phone, "pointermove", move],
      [phone, "pointerleave", leave],
      [phone, "pointercancel", leave],
      [window, "blur", reset],
      [document, "visibilitychange", reset],
      [desktop, "change", reset],
      [reduced, "change", reset],
    ];
    events.forEach(([target, name, fn]) => target.addEventListener(name, fn));
    return () => {
      events.forEach(([target, name, fn]) =>
        target.removeEventListener(name, fn),
      );
      reset();
    };
  }, [device, canvas]);
}

export function Phone() {
  const video = useRef(null),
    device = useRef(null),
    canvas = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [manualPause, setManualPause] = useState(() => reduceMotion().matches);
  const [visible, setVisible] = useState(true);
  useParticles(device, canvas);

  useEffect(() => {
    const reduced = reduceMotion();
    const media = video.current;
    const change = () => {
      if (reduced.matches) setManualPause(true);
    };
    reduced.addEventListener("change", change);
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    observer.observe(media);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", change);
    };
  }, []);
  useEffect(() => {
    const v = video.current;
    if (manualPause || !visible) v.pause();
    else
      v.play().catch((error) => {
        if (error.name !== "AbortError") setPlaying(false);
      });
  }, [manualPause, visible]);
  function toggle() {
    if (!video.current.paused) {
      video.current.pause();
      setManualPause(true);
    } else {
      setManualPause(false);
      video.current.play().catch(() => setPlaying(false));
    }
  }
  return (
    <div className="phone-track">
      <div className="phone-holder">
        <canvas className="particles" ref={canvas} aria-hidden="true" />
        <div className="device" ref={device}>
          <video
            poster="/app/poster.png"
            ref={video}
            loop
            muted
            autoPlay={!manualPause}
            playsInline
            preload={manualPause ? "none" : "metadata"}
            disablePictureInPicture
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onError={() => setFailed(true)}
            aria-label="Demonstração sem som da app INUNDE"
          >
            <source src="/app/inunde.mp4" type="video/mp4" />
          </video>
          {failed && (
            <img
              src="/app/poster.png"
              alt="Início da app INUNDE"
              className="fallback"
            />
          )}
          <img src="/app/telemovel.webp" className="frame" alt="" />
        </div>
        {!failed && (
          <button
            className="playback"
            type="button"
            aria-label={playing ? "Pausar vídeo" : "Reproduzir vídeo"}
            onClick={toggle}
          >
            {playing ? <Pause weight="fill" /> : <Play weight="fill" />}
          </button>
        )}
      </div>
    </div>
  );
}
