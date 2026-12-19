"use client";

import { Box, CircleSlash, PackagePlus } from "lucide-react";
import { useT } from "@/components/locale-provider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

type Row = {
  name: string;
  kind: "game" | "loader" | "mod" | "dep" | "removed";
};

/** v3.5 之前：模组本身之外还要再装三个前置 */
const BEFORE: Row[] = [
  { name: "Minecraft 1.20.1", kind: "game" },
  { name: "Forge", kind: "loader" },
  { name: "Cloth Config", kind: "dep" },
  { name: "GeckoLib", kind: "dep" },
  { name: "YACL", kind: "dep" },
];

/** v3.5 起：前置全部移除，只剩本体 + Forge + 模组 */
const AFTER: Row[] = [
  { name: "Minecraft 1.20.1", kind: "game" },
  { name: "Forge", kind: "loader" },
  { name: "verity-cn-v3.5.4.jar", kind: "mod" },
  { name: "Cloth Config", kind: "removed" },
  { name: "GeckoLib", kind: "removed" },
  { name: "YACL", kind: "removed" },
];

function ModRow({ row, tag }: { row: Row; tag?: string }) {
  const removed = row.kind === "removed";
  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <span
        aria-hidden="true"
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-lg border",
          row.kind === "mod"
            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
            : removed
              ? "border-dashed border-border/60 text-muted-foreground/60"
              : "border-border/60 bg-background text-muted-foreground"
        )}
      >
        {removed ? (
          <CircleSlash className="size-4" />
        ) : row.kind === "dep" ? (
          <PackagePlus className="size-4" />
        ) : (
          <Box className="size-4" />
        )}
      </span>
      <span
        className={cn(
          "min-w-0 flex-1 truncate font-mono text-sm",
          removed && "text-muted-foreground/70 line-through"
        )}
      >
        {row.name}
      </span>
      {tag ? (
        <span
          className={cn(
            "shrink-0 rounded-full border px-2 py-0.5 text-[11px]",
            row.kind === "mod"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
              : row.kind === "dep"
                ? "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                : "border-border/60 text-muted-foreground"
          )}
        >
          {tag}
        </span>
      ) : null}
    </li>
  );
}

/**
 * 依赖对比：把「以前要装一堆前置」和「现在只要本体 + Forge」摆在一起，
 * 切换时能看到前置模组被划掉。默认停在「现在」。
 */
export function ZeroDeps() {
  const t = useT();

  return (
    <Tabs defaultValue="after" className="gap-0">
      <div className="overflow-hidden rounded-xl border border-border/60 bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04),0_18px_50px_-28px_rgba(0,0,0,0.4)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-muted/40 px-3 py-2">
          <span className="min-w-0 truncate font-mono text-[11px] text-muted-foreground">
            .minecraft/mods/
          </span>
          <TabsList>
            <TabsTrigger value="before">{t("page.121")}</TabsTrigger>
            <TabsTrigger value="after">{t("page.122")}</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="before" className="mt-0">
          <ul className="divide-y divide-border/60">
            {BEFORE.map((row) => (
              <ModRow
                key={row.name}
                row={row}
                tag={row.kind === "dep" ? t("page.187") : undefined}
              />
            ))}
          </ul>
          <p className="border-t border-border/60 bg-muted/20 px-4 py-3 text-sm text-muted-foreground">
            {t("page.123")}
          </p>
        </TabsContent>

        <TabsContent value="after" className="mt-0">
          <ul className="divide-y divide-border/60">
            {AFTER.map((row) => (
              <ModRow
                key={row.name}
                row={row}
                tag={
                  row.kind === "mod"
                    ? t("page.190")
                    : row.kind === "loader"
                      ? t("page.189")
                      : row.kind === "removed"
                        ? t("page.191")
                        : undefined
                }
              />
            ))}
          </ul>
          <p className="border-t border-border/60 bg-muted/20 px-4 py-3 text-sm text-muted-foreground">
            {t("page.124")}
          </p>
        </TabsContent>
      </div>
    </Tabs>
  );
}
