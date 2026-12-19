"use client";

import * as React from "react";

type Options = {
  /** 提前多少像素触发，滚出视口前先留一点余量 */
  rootMargin?: string;
};

/**
 * 元素当前是否在视口内。
 * 用来在滚出屏幕时暂停 3D 画布与频谱动画，手机上省电。
 * SSR 与首帧默认返回 true，避免首屏内容不渲染。
 */
export function useInView<T extends Element>(
  ref: React.RefObject<T | null>,
  { rootMargin = "200px 0px" }: Options = {}
): boolean {
  const [inView, setInView] = React.useState(true);

  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (entry) setInView(entry.isIntersecting);
      },
      { rootMargin }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);

  return inView;
}
