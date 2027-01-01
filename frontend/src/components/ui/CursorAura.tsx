import { useEffect, useRef } from "react";

/**
 * Minimal dot + lagging outer ring cursor matching a clean editorial aesthetic.
 * Active only on fine pointers (desktop) and disabled when reduced motion is
 * requested. Uses direct DOM transforms so there are zero React re-renders.
 */
export function CursorAura() {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!finePointer.matches || reducedMotion.matches) {
      return;
    }

    // Hide the native arrow so the dot-and-ring cursor replaces it cleanly.
    const styleEl = document.createElement("style");
    styleEl.textContent =
      "*, *::before, *::after { cursor: none !important; }";
    document.head.appendChild(styleEl);

    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let visible = false;
    let hoveringInteractive = false;
    let pressed = false;
    let rafId = 0;

    function isInteractive(target: EventTarget | null): boolean {
      if (!(target instanceof Element)) return false;
      return (
        target.closest("button, a, input, select, textarea, [role='button']") !==
        null
      );
    }

    function setVisible(next: boolean) {
      visible = next;
      if (dotRef.current) dotRef.current.style.opacity = next ? "1" : "0";
      if (ringRef.current) ringRef.current.style.opacity = next ? "1" : "0";
    }

    function onPointerMove(e: PointerEvent) {
      targetX = e.clientX;
      targetY = e.clientY;
      hoveringInteractive = isInteractive(e.target);

      if (!visible) {
        ringX = targetX;
        ringY = targetY;
        setVisible(true);
      }

      if (dotRef.current) {
        const dotScale = pressed ? 0.75 : 1;
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%) scale(${dotScale})`;
      }
    }

    function onPointerDown() {
      pressed = true;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%) scale(0.75)`;
      }
    }

    function onPointerUp() {
      pressed = false;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%) scale(1)`;
      }
    }

    function onPointerLeave() {
      setVisible(false);
    }

    function animate() {
      ringX += (targetX - ringX) * 0.16;
      ringY += (targetY - ringY) * 0.16;

      if (ringRef.current) {
        const scale = pressed ? 0.85 : hoveringInteractive ? 1.45 : 1;
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${scale})`;
        ringRef.current.style.borderColor = hoveringInteractive
          ? "rgba(220, 216, 208, 0.7)"
          : "rgba(220, 216, 208, 0.35)";
      }

      rafId = window.requestAnimationFrame(animate);
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    rafId = window.requestAnimationFrame(animate);

    return () => {
      styleEl.remove();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9999]">
      {/* Crisp white centre dot */}
      <div
        ref={dotRef}
        style={{
          position: "fixed",
          left: 0,
          top: 0,
          width: "6px",
          height: "6px",
          borderRadius: "9999px",
          backgroundColor: "#DCD8D0",
          opacity: 0,
          transition: "opacity 180ms ease-out",
          willChange: "transform",
        }}
      />

      {/* Thin smooth-trailing outer ring */}
      <div
        ref={ringRef}
        style={{
          position: "fixed",
          left: 0,
          top: 0,
          width: "36px",
          height: "36px",
          borderRadius: "9999px",
          border: "1px solid rgba(220, 216, 208, 0.35)",
          opacity: 0,
          transition: "opacity 220ms ease-out, border-color 180ms ease-out",
          willChange: "transform",
        }}
      />
    </div>
  );
}
