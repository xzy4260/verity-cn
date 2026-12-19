import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * 截图外框：仿窗口标题栏 + 圆角卡片，和站点其它卡片风格一致。
 * 只负责展示，尺寸由调用方给，保证布局不跳动。
 */
export function ShotFrame({
  src,
  alt,
  width,
  height,
  label,
  caption,
  className,
  sizes = "(max-width: 1024px) 100vw, 60vw",
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** 标题栏上的小字标签 */
  label: string;
  caption?: string;
  className?: string;
  sizes?: string;
}) {
  return (
    <figure
      className={cn(
        "group relative overflow-hidden rounded-xl border border-border/60 bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04),0_18px_50px_-28px_rgba(0,0,0,0.4)] transition-[border-color] duration-300 hover:border-foreground/15",
        className
      )}
    >
      <div className="flex items-center gap-1.5 border-b border-border/60 bg-muted/40 px-3 py-2">
        <span className="size-2 rounded-full bg-border" aria-hidden="true" />
        <span className="size-2 rounded-full bg-border" aria-hidden="true" />
        <span className="size-2 rounded-full bg-border" aria-hidden="true" />
        <span className="ml-2 min-w-0 truncate font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          {label}
        </span>
      </div>
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes={sizes}
        className="h-auto w-full bg-muted/30"
      />
      {caption ? (
        <figcaption className="border-t border-border/60 px-4 py-2.5 text-xs text-muted-foreground">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
