"use client";

import { useCallback, useLayoutEffect, useRef, type KeyboardEvent, type PointerEvent } from "react";
import { clampOffset, fromFraction, parseFraction, toFraction, type Fraction, type Free } from "./floating-position";

const KEY_STEP_PX = 16;

function freeSpace(element: HTMLElement): { parent: HTMLElement; free: Free } | null {
  const parent = element.offsetParent as HTMLElement | null;
  if (!parent) return null;
  return { parent, free: { width: Math.max(0, parent.clientWidth - element.offsetWidth - 16), height: Math.max(0, parent.clientHeight - element.offsetHeight - 16) } };
}

export function useDraggable(storageKey: string) {
  const ref = useRef<HTMLDivElement>(null);
  const fraction = useRef<Fraction | null>(null);
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);

  const place = useCallback((left: number, top: number) => {
    const element = ref.current;
    const space = element && freeSpace(element);
    if (!element || !space) return;
    const spot = clampOffset(left, top, space.free);
    element.style.left = `${spot.left}px`;
    element.style.top = `${spot.top}px`;
    element.dataset.placed = "true";
    fraction.current = toFraction(spot.left, spot.top, space.free);
  }, []);

  const restore = useCallback(() => {
    const element = ref.current;
    const space = element && freeSpace(element);
    if (!element || !space || !fraction.current) return;
    const spot = fromFraction(fraction.current, space.free);
    place(spot.left, spot.top);
  }, [place]);

  const save = () => {
    if (fraction.current) window.localStorage.setItem(storageKey, JSON.stringify(fraction.current));
  };

  useLayoutEffect(() => {
    fraction.current = parseFraction(window.localStorage.getItem(storageKey));
    restore();
    const element = ref.current;
    const parent = element?.offsetParent;
    if (!element || !parent) return;
    const observer = new ResizeObserver(restore);
    observer.observe(element);
    observer.observe(parent);
    return () => observer.disconnect();
  }, [storageKey, restore]);

  const current = () => {
    const element = ref.current;
    const parent = element?.offsetParent as HTMLElement | null;
    if (!element || !parent) return null;
    const box = element.getBoundingClientRect();
    const frame = parent.getBoundingClientRect();
    return { left: box.left - frame.left, top: box.top - frame.top };
  };

  const handleProps = {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      const start = current();
      if (!start) return;
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      drag.current = { x: event.clientX, y: event.clientY, ...start };
      place(start.left, start.top);
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      const from = drag.current;
      if (from) place(from.left + event.clientX - from.x, from.top + event.clientY - from.y);
    },
    onPointerUp: () => {
      if (!drag.current) return;
      drag.current = null;
      save();
    },
    onDoubleClick: () => {
      const element = ref.current;
      fraction.current = null;
      window.localStorage.removeItem(storageKey);
      if (!element) return;
      element.style.left = "";
      element.style.top = "";
      element.dataset.placed = "false";
    },
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      const moves: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      const move = moves[event.key];
      const start = current();
      if (!move || !start) return;
      event.preventDefault();
      place(start.left + move[0] * KEY_STEP_PX, start.top + move[1] * KEY_STEP_PX);
      save();
    },
  };

  return { ref, handleProps };
}
