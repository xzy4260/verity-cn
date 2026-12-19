"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

type DragStripProps = {
  children: ReactNode;
  ariaLabel: string;
  activeIndex: number;
  className?: string;
};

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

/**
 * 内置横向拖拽条：不依赖浏览器原生横向滚动 / 滚动条，
 * 统一处理鼠标、触摸、手写笔、滚轮与键盘。
 */
export function DragStrip({
  children,
  ariaLabel,
  activeIndex,
  className,
}: DragStripProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);
  const [instant, setInstant] = useState(false);
  const offsetRef = useRef(0);
  const maxOffsetRef = useRef(0);
  const [maxOffset, setMaxOffset] = useState(0);
  const inertiaRef = useRef(0);
  const inertiaActiveRef = useRef(false);
  const suppressClickRef = useRef(false);
  const dragRef = useRef({
    pointerId: null as number | null,
    startX: 0,
    startY: 0,
    startOffset: 0,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
    moved: false,
  });

  const stopInertia = useCallback(() => {
    cancelAnimationFrame(inertiaRef.current);
    inertiaActiveRef.current = false;
    setInstant(false);
  }, []);

  const applyOffset = useCallback((value: number) => {
    const next = clamp(value, -maxOffsetRef.current, 0);
    offsetRef.current = next;
    setOffset(next);
    return next;
  }, []);

  const measure = useCallback(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;
    const nextMax = Math.max(0, track.scrollWidth - viewport.clientWidth);
    maxOffsetRef.current = nextMax;
    setMaxOffset(nextMax);
    applyOffset(offsetRef.current);
  }, [applyOffset]);

  const ensureVisible = useCallback(
    (index: number) => {
      const viewport = viewportRef.current;
      const track = trackRef.current;
      if (!viewport || !track) return;
      const item = track.querySelectorAll<HTMLElement>("[data-strip-item]")[index];
      if (!item) return;
      const pad = 6;
      const viewLeft = -offsetRef.current;
      const viewRight = viewLeft + viewport.clientWidth;
      const trackRect = track.getBoundingClientRect();
      const itemRect = item.getBoundingClientRect();
      const itemLeft = itemRect.left - trackRect.left;
      const itemRight = itemLeft + itemRect.width;
      if (itemLeft < viewLeft + pad) {
        applyOffset(-(itemLeft - pad));
      } else if (itemRight > viewRight - pad) {
        applyOffset(-(itemRight - viewport.clientWidth + pad));
      }
    },
    [applyOffset]
  );

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;
    measure();
    const ro = new ResizeObserver(() => measure());
    ro.observe(viewport);
    ro.observe(track);
    return () => ro.disconnect();
  }, [measure]);

  useEffect(() => {
    ensureVisible(activeIndex);
  }, [activeIndex, ensureVisible, maxOffset]);

  useEffect(
    () => () => {
      cancelAnimationFrame(inertiaRef.current);
    },
    []
  );

  // 滚轮：纵向或横向滚轮都映射为内部平移；只有还能移动时才拦截页面滚动
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const onWheel = (e: WheelEvent) => {
      if (maxOffsetRef.current <= 0) return;
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (!delta) return;
      const current = offsetRef.current;
      const next = clamp(current - delta, -maxOffsetRef.current, 0);
      if (next === current) return;
      e.preventDefault();
      stopInertia();
      applyOffset(next);
    };
    viewport.addEventListener("wheel", onWheel, { passive: false });
    return () => viewport.removeEventListener("wheel", onWheel);
  }, [applyOffset, stopInertia]);

  const startInertia = useCallback(
    (velocity: number) => {
      stopInertia();
      inertiaActiveRef.current = true;
      setInstant(true);
      let v = velocity;
      let last = performance.now();
      const step = (now: number) => {
        const dt = Math.min(32, now - last);
        last = now;
        const before = offsetRef.current;
        const next = applyOffset(before + v * (dt / 16));
        if (next === before && Math.abs(v) > 0.05) v = 0;
        v *= Math.pow(0.94, dt / 16);
        if (Math.abs(v) > 0.05) {
          inertiaRef.current = requestAnimationFrame(step);
        } else {
          inertiaActiveRef.current = false;
          setInstant(false);
        }
      };
      inertiaRef.current = requestAnimationFrame(step);
    },
    [applyOffset, stopInertia]
  );

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (maxOffsetRef.current <= 0) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    stopInertia();
    setInstant(true);
    const d = dragRef.current;
    d.pointerId = e.pointerId;
    d.startX = e.clientX;
    d.startY = e.clientY;
    d.startOffset = offsetRef.current;
    d.lastX = e.clientX;
    d.lastTime = performance.now();
    d.velocity = 0;
    d.moved = false;
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved) {
      if (Math.abs(dx) > 4 && Math.abs(dx) > Math.abs(dy)) {
        d.moved = true;
        suppressClickRef.current = true;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          /* 忽略拿不到捕获的情况 */
        }
      } else if (Math.abs(dy) > 8) {
        // 纵向手势交还给页面滚动
        d.pointerId = null;
        return;
      } else {
        return;
      }
    }
    const now = performance.now();
    const dt = Math.max(1, now - d.lastTime);
    d.velocity = ((e.clientX - d.lastX) / dt) * 16;
    d.lastX = e.clientX;
    d.lastTime = now;
    applyOffset(d.startOffset + dx);
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>, allowInertia: boolean) => {
    const d = dragRef.current;
    if (d.pointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const useInertia = allowInertia && d.moved && Math.abs(d.velocity) > 0.3;
    d.pointerId = null;
    d.moved = false;
    if (useInertia) {
      startInertia(d.velocity);
    } else {
      setInstant(false);
    }
    window.setTimeout(() => {
      suppressClickRef.current = false;
    }, 0);
  };

  const onClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!suppressClickRef.current) return;
    e.preventDefault();
    e.stopPropagation();
    suppressClickRef.current = false;
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    if (maxOffsetRef.current <= 0) return;
    e.preventDefault();
    stopInertia();
    const step = 40 * (e.shiftKey ? 2 : 1);
    applyOffset(offsetRef.current + (e.key === "ArrowLeft" ? step : -step));
  };

  const hasOverflow = maxOffset > 0;
  const canScrollLeft = hasOverflow && offset < -0.5;
  const canScrollRight = hasOverflow && offset > -maxOffset + 0.5;

  return (
    <div
      ref={viewportRef}
      role="group"
      aria-label={ariaLabel}
      tabIndex={hasOverflow ? 0 : -1}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(e) => endDrag(e, true)}
      onPointerCancel={(e) => endDrag(e, false)}
      onClickCapture={onClickCapture}
      onKeyDown={onKeyDown}
      className={`relative touch-pan-y select-none overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-ring/50 ${className ?? ""}`}
    >
      <div
        ref={trackRef}
        className="flex w-max items-center gap-1 px-1 py-1 will-change-transform"
        style={{
          transform: `translate3d(${offset}px, 0, 0)`,
          transition: instant ? "none" : "transform 180ms ease-out",
        }}
      >
        {children}
      </div>
      {hasOverflow && (
        <>
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 left-0 w-5 bg-gradient-to-r from-background via-background/80 to-transparent transition-opacity duration-200 ${
              canScrollLeft ? "opacity-100" : "opacity-0"
            }`}
          />
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 right-0 w-5 bg-gradient-to-l from-background via-background/80 to-transparent transition-opacity duration-200 ${
              canScrollRight ? "opacity-100" : "opacity-0"
            }`}
          />
        </>
      )}
    </div>
  );
}
