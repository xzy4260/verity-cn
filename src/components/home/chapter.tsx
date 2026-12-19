"use client";

import * as React from "react";
import { CircleCheck } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { cn } from "@/lib/utils";

export type ChapterMeta = {
  id: string;
  /** 两位数序号，如 01 */
  index: string;
  eyebrow: string;
  title: string;
  desc: string;
  bullets?: string[];
};

/**
 * 章节骨架：左文右图的叙事布局。
 * 桌面端左栏 sticky，跟着右侧内容走；窄屏自动堆叠，不会出现半屏空白。
 */
export function ChapterSection({
  meta,
  total,
  children,
  className,
}: {
  meta: ChapterMeta;
  total: number;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      id={meta.id}
      aria-labelledby={`${meta.id}-title`}
      className={cn("scroll-mt-20 border-t py-16 sm:py-20 lg:py-28", className)}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-14 xl:gap-20">
          <Reveal className="lg:sticky lg:top-24 lg:self-start">
            <ChapterHead meta={meta} total={total} />
          </Reveal>
          <div className="min-w-0 space-y-6">{children}</div>
        </div>
      </div>
    </section>
  );
}

function ChapterHead({ meta, total }: { meta: ChapterMeta; total: number }) {
  return (
    <div className="relative">
      {/* 序号幽灵字：只做层次，不抢文字 */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-8 right-0 select-none font-mono text-[5.5rem] font-bold leading-none tracking-tighter text-foreground/[0.045] sm:text-[7rem]"
      >
        {meta.index}
      </span>
      <div className="flex items-center gap-3">
        <span className="font-mono text-xs tracking-[0.2em] text-muted-foreground">
          {meta.index} / {String(total).padStart(2, "0")}
        </span>
        <span
          aria-hidden="true"
          className="h-px flex-1 bg-gradient-to-r from-border via-border/40 to-transparent"
        />
      </div>
      <p className="mt-5 text-sm font-medium text-muted-foreground">{meta.eyebrow}</p>
      <h2
        id={`${meta.id}-title`}
        className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
      >
        {meta.title}
      </h2>
      <p className="mt-4 leading-relaxed text-muted-foreground">{meta.desc}</p>
      {meta.bullets?.length ? (
        <ul className="mt-6 space-y-2.5">
          {meta.bullets.map((b) => (
            <li key={b} className="flex items-start gap-2.5 text-sm">
              <CircleCheck
                className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
              <span className="min-w-0">{b}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/**
 * 章节索引：一条带节点的旅程线，点一下跳到对应章节，
 * 滚动时高亮当前所在章节。窄屏可横向滑动，不换行不溢出。
 */
export function ChapterIndex({
  items,
  label,
}: {
  items: { id: string; index: string; title: string }[];
  label: string;
}) {
  const [active, setActive] = React.useState(items[0]?.id ?? "");
  const ids = items.map((i) => i.id).join(",");

  React.useEffect(() => {
    const els = ids
      .split(",")
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!els.length) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      // 视口上三分之一处那条线以上的最后一章，就是当前章节
      const line = window.innerHeight * 0.35;
      let current = els[0].id;
      for (const el of els) {
        if (el.getBoundingClientRect().top <= line) current = el.id;
      }
      setActive(current);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    // 首帧放在下一帧算，避免在 effect 里同步 setState
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ids]);

  return (
    <nav aria-label={label}>
      <ol className="scrollbar-thin-x -mx-4 flex items-stretch overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {items.map((item, i) => {
          const isActive = active === item.id;
          const isLast = i === items.length - 1;
          return (
            <li key={item.id} className="min-w-[8.5rem] flex-1">
              <a
                href={`#${item.id}`}
                aria-current={isActive ? "true" : undefined}
                className="group block rounded-lg px-2 py-2 outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "flex size-6 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] transition-colors",
                      isActive
                        ? "border-foreground bg-foreground text-background"
                        : "border-border text-muted-foreground group-hover:border-foreground/30 group-hover:text-foreground"
                    )}
                  >
                    {item.index}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "h-px flex-1",
                      isLast ? "bg-transparent" : isActive ? "bg-foreground/30" : "bg-border"
                    )}
                  />
                </div>
                <span
                  className={cn(
                    "mt-2 block text-sm transition-colors",
                    isActive
                      ? "font-medium text-foreground"
                      : "text-muted-foreground group-hover:text-foreground"
                  )}
                >
                  {item.title}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
