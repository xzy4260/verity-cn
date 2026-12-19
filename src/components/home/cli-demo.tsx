"use client";

import * as React from "react";
import { useT } from "@/components/locale-provider";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

/**
 * 聊天栏 CLI 模式演示：一个可交互的小样，
 * 打开时显示模型的思考过程，关掉后只剩正常对话——对应「设置内可关闭」。
 */
export function CliDemo() {
  const t = useT();
  const [cliOn, setCliOn] = React.useState(true);

  return (
    <div className="overflow-hidden rounded-xl border border-border/60 bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04),0_18px_50px_-28px_rgba(0,0,0,0.4)]">
      <div className="flex items-center justify-between gap-3 border-b border-border/60 bg-muted/40 px-4 py-2.5">
        <span className="min-w-0 truncate font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          chat
        </span>
        <div className="flex shrink-0 items-center gap-2">
          <label htmlFor="cli-demo-switch" className="text-xs text-muted-foreground">
            {t("page.160")}
          </label>
          <Switch id="cli-demo-switch" checked={cliOn} onCheckedChange={setCliOn} />
        </div>
      </div>

      {/* 深色聊天面板：模拟游戏内 HUD，明暗主题下都保持一致 */}
      <div className="space-y-2 bg-zinc-950 p-4 font-mono text-xs leading-relaxed text-zinc-300">
        <p className="text-zinc-100">{t("page.192")}</p>
        <div
          aria-hidden={!cliOn}
          className={cn(
            "grid transition-[grid-template-rows,opacity] duration-300 ease-out",
            cliOn ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
          )}
        >
          <div className="overflow-hidden">
            <p className="text-zinc-500">{t("page.188")}</p>
          </div>
        </div>
        <p className="text-zinc-100">
          {t("page.162")} <span className="text-zinc-500">neutral_talking</span>
        </p>
        <p className="border-t border-zinc-800 pt-2 text-[11px] text-zinc-500">
          Kilo-auto/free · 4.9s
        </p>
      </div>

      <p className="border-t border-border/60 px-4 py-2.5 text-xs text-muted-foreground">
        {t("page.161")}
      </p>
    </div>
  );
}
