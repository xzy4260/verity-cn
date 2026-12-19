"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * 提前触发距离。元素在进入视口之前就把动画播完，
 * 这样向下滚动时不会出现「该有内容却是空白」的区域。
 */
const PRETRIGGER_MIN = 90;

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

type RevealTag = "div" | "section" | "article" | "li" | "header" | "footer";

export function Reveal({
  children,
  className = "",
  delay = 0,
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  as?: RevealTag;
}) {
  const ref = React.useRef<HTMLElement>(null);
  const [visible, setVisible] = React.useState(false);

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const vh = window.innerHeight || document.documentElement.clientHeight || 0;

    // 首屏内（含预触发区）的内容立刻显示，保证第一帧就有内容
    if (el.getBoundingClientRect().top < vh + PRETRIGGER_MIN) {
      setVisible(true);
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            io.disconnect();
            return;
          }
        }
      },
      { threshold: 0, rootMargin: `0px 0px ${PRETRIGGER_MIN}px 0px` }
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  // 用 createElement 而不是 JSX：标签是动态的，JSX 下 ref 的类型推不出来
  return React.createElement(
    as,
    {
      ref,
      className: cn("reveal", visible && "is-visible", className),
      style: delay ? { transitionDelay: `${Math.min(delay, 100)}ms` } : undefined,
    },
    children
  );
}
