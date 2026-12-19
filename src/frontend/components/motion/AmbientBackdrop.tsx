"use client";

import { useEffect, useRef } from "react";

/**
 * Fixed GPU-composited ambient backdrop with a smooth lerped
 * cursor-following dual gradient layer tailored to both themes.
 * Mutates transforms directly via refs inside rAF for zero React re-renders.
 */
export function AmbientBackdrop() {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const hasFinePointer = window.matchMedia?.("(pointer: fine)").matches ?? true;
    if (prefersReduced || !hasFinePointer) return;

    // Initial resting position (upper-right hero area)
    let targetX = window.innerWidth * 0.72;
    let targetY = window.innerHeight * 0.28;
    let outerX = targetX;
    let outerY = targetY;
    let innerX = targetX;
    let innerY = targetY;
    let active = 0.75;
    let targetOpacity = 0.75;
    let rafId = 0;

    function handleMove(e: PointerEvent) {
      targetX = e.clientX;
      targetY = e.clientY;
      targetOpacity = 1;
    }

    function handleLeave() {
      targetOpacity = 0.35;
    }

    function handleEnter() {
      targetOpacity = 1;
    }

    function loop() {
      outerX += (targetX - outerX) * 0.055;
      outerY += (targetY - outerY) * 0.055;
      innerX += (targetX - innerX) * 0.115;
      innerY += (targetY - innerY) * 0.115;
      active += (targetOpacity - active) * 0.06;

      outer!.style.transform = `translate3d(${outerX}px, ${outerY}px, 0) translate(-50%, -50%)`;
      outer!.style.opacity = active.toFixed(3);
      inner!.style.transform = `translate3d(${innerX}px, ${innerY}px, 0) translate(-50%, -50%)`;
      inner!.style.opacity = active.toFixed(3);

      rafId = window.requestAnimationFrame(loop);
    }

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", handleLeave, { passive: true });
    document.documentElement.addEventListener("pointerenter", handleEnter, { passive: true });
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handleMove);
      document.documentElement.removeEventListener("pointerleave", handleLeave);
      document.documentElement.removeEventListener("pointerenter", handleEnter);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div className="mw-ambient-base absolute inset-0" />
      {/* Real banknote guilloche micro-texture switching cleanly per theme */}
      <div className="mw-texture-layer absolute inset-0" />
      <div className="mw-ambient-orb-a absolute -top-[18%] -right-[10%] h-[70vh] w-[70vw] rounded-full" />
      <div className="mw-ambient-orb-b absolute top-[26%] -left-[16%] h-[65vh] w-[65vw] rounded-full" />
      <div className="mw-ambient-orb-c absolute -bottom-[20%] right-[12%] h-[58vh] w-[58vw] rounded-full" />

      {/* Dual-layer smooth cursor-following gradient */}
      <div
        ref={outerRef}
        className="mw-cursor-outer absolute top-0 left-0 h-[720px] w-[720px] rounded-full"
      />
      <div
        ref={innerRef}
        className="mw-cursor-inner absolute top-0 left-0 h-[340px] w-[340px] rounded-full"
      />
    </div>
  );
}
