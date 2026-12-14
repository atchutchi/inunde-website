import confetti from "canvas-confetti";
import { Sparkle } from "@phosphor-icons/react";

function celebrate(link) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const { left, top, width, height } = link.getBoundingClientRect();
  const x = (left + width / 2) / window.innerWidth;
  const y = (top + height / 2) / window.innerHeight;
  const reverse = top < 125;
  confetti({
    particleCount: 42,
    startVelocity: 20,
    spread: 94,
    angle: (reverse ? -90 : 90) + (x > 0.75 ? (reverse ? -22 : 22) : 0),
    origin: { x, y },
    colors: ["#44B57C", "#6EDF9F", "#FFD15B", "#FFFFFF"],
    shapes: ["circle", "square", "star"],
    scalar: 0.83,
    ticks: 63,
    gravity: 0.88,
    disableForReducedMotion: true,
    zIndex: 150,
  });
}

export function ActionLink({ children, className = "", onClick, ...props }) {
  return (
    <a
      {...props}
      className={"action-link " + className}
      onClick={(event) => {
        celebrate(event.currentTarget);
        onClick?.(event);
      }}
    >
      {children}
      <Sparkle aria-hidden="true" weight="fill" className="twinkle first" />
      <Sparkle aria-hidden="true" weight="fill" className="twinkle second" />
    </a>
  );
}
