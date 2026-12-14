import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  readPreference,
  savePreference,
  startPixel,
  stopPixel,
} from "./marketing";

const choice = () => readPreference(document.cookie);
const activate = () =>
  startPixel(
    window,
    document,
    import.meta.env.VITE_META_PIXEL_ID,
    import.meta.env.PROD,
  );

export function CookieChoice() {
  const trigger = useRef(null),
    panel = useRef(null);
  const [preference, setPreference] = useState(choice);
  const [open, setOpen] = useState(
    () => !choice() || location.hash === "#cookies",
  );
  const [review, setReview] = useState(() => location.hash === "#cookies");
  useEffect(() => {
    function sync() {
      const saved = choice();
      setPreference(saved);
      if (saved === "marketing") activate();
      else stopPixel();
      if (!saved) setOpen(true);
    }
    function route() {
      if (location.hash === "#cookies") {
        setReview(true);
        setOpen(true);
      }
    }
    sync();
    window.addEventListener("pageshow", sync);
    window.addEventListener("focus", sync);
    window.addEventListener("hashchange", route);
    return () => {
      window.removeEventListener("pageshow", sync);
      window.removeEventListener("focus", sync);
      window.removeEventListener("hashchange", route);
    };
  }, []);
  useEffect(() => {
    if (open && review) panel.current?.focus({ preventScroll: true });
  }, [open, review]);
  useEffect(() => {
    if (!open) return;
    const observer = new ResizeObserver(() => {
      if (panel.current)
        document.documentElement.style.setProperty(
          "--choice-space",
          panel.current.offsetHeight + "px",
        );
    });
    observer.observe(panel.current);
    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty("--choice-space");
    };
  }, [open]);
  function close() {
    if (location.hash === "#cookies")
      history.replaceState(null, "", location.pathname + location.search);
    setOpen(false);
    if (review) trigger.current?.focus({ preventScroll: true });
  }
  function choose(value) {
    savePreference(value);
    setPreference(value);
    close();
    if (value === "marketing") activate();
    else stopPixel();
  }
  return (
    <>
      <button
        type="button"
        className="manage-cookies"
        ref={trigger}
        aria-expanded={open}
        onClick={() => {
          setReview(true);
          setOpen(true);
          panel.current?.focus({ preventScroll: true });
        }}
      >
        Gerir cookies
      </button>
      {open &&
        createPortal(
          <aside
            className="cookie-choice"
            role="region"
            aria-labelledby="cookies-label"
            ref={panel}
            tabIndex={-1}
            onKeyDown={(e) => {
              if (e.key === "Escape" && review) close();
            }}
          >
            <div>
              <h2 id="cookies-label">Preferências de cookies</h2>
              <p>
                Os cookies essenciais guardam a tua escolha e ajudam a proteger
                o site. Se aceitares, usamos o Meta Pixel para medir visitas e o
                desempenho dos anúncios.{" "}
                <a href="/privacidade/#cookies">Saber mais</a>
              </p>
              {review && preference && (
                <p className="selection">
                  Escolha actual ·{" "}
                  {preference === "marketing"
                    ? "Essenciais e marketing"
                    : "Só essenciais"}
                </p>
              )}
            </div>
            <div className="cookie-actions">
              <button onClick={() => choose("essential")}>Só essenciais</button>
              <button onClick={() => choose("marketing")}>Aceitar todos</button>
              {review && preference && (
                <button className="cancel-choice" onClick={close}>
                  Manter escolha
                </button>
              )}
            </div>
          </aside>,
          document.body,
        )}
    </>
  );
}
