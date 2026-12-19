"use client";

import { useT } from "@/components/locale-provider";

/**
 * 歌词渐变预览：把「激活色 → 终点色」的渐变直接画在文字上，
 * 固定深色底，明暗主题下看起来都像游戏里的歌词面板。
 */
export function LyricDemo() {
  const t = useT();

  return (
    <div className="overflow-hidden rounded-xl border border-border/60 bg-zinc-950 p-5 text-zinc-100 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_18px_50px_-28px_rgba(0,0,0,0.4)]">
      <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
        {t("page.150")}
      </p>
      <p className="lyric-active mt-3 text-lg font-semibold sm:text-xl">{t("page.151")}</p>
      <p className="lyric-next mt-1.5 text-sm sm:text-base">{t("page.152")}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2 font-mono text-[11px] text-zinc-500">
        <span className="size-3 rounded-full bg-white ring-1 ring-white/20" aria-hidden="true" />
        <span>#FFFFFF</span>
        <span aria-hidden="true">→</span>
        <span className="size-3 rounded-full bg-[#00aaff]" aria-hidden="true" />
        <span>#00AAFF</span>
      </div>
    </div>
  );
}
