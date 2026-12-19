"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Play, Pause, SkipBack, SkipForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/components/locale-provider";
import { useInView } from "@/hooks/use-in-view";
import Cube3D, { type CubeVisualizer } from "@/components/Cube3D";
import {
  CUBE_ENERGY_BANDS,
  CUBE_ENERGY_BASE64,
  CUBE_ENERGY_FPS,
} from "@/lib/cube-visualizer-data";

const PLAYLIST = [
  {
    src: "https://music.163.com/song/media/outer/url?id=3400225349.mp3",
    title: "Matrix",
  },
  {
    src: "https://music.163.com/song/media/outer/url?id=2115551659.mp3",
    title: "My gal",
  },
];

const decodedEnergy: (CubeVisualizer | null)[] = [];

/** 硬编码的原站能量数据，首次使用时解码并缓存 */
function getHardcodedVisualizer(index: number): CubeVisualizer | null {
  if (typeof atob === "undefined") return null;
  const cached = decodedEnergy[index];
  if (cached) return cached;
  const base64 = CUBE_ENERGY_BASE64[index];
  if (!base64) return null;
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  const viz: CubeVisualizer = {
    fps: CUBE_ENERGY_FPS,
    bands: CUBE_ENERGY_BANDS,
    data: bytes,
  };
  decodedEnergy[index] = viz;
  return viz;
}

const fmt = (t: number) =>
  `${Math.floor(t / 60)}:${Math.floor(t % 60).toString().padStart(2, "0")}`;

export function MusicPlayer() {
  const t = useT();
  const audioRef = useRef<HTMLAudioElement>(null);
  const spectrumRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<number>(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [trackIdx, setTrackIdx] = useState(0);
  // 用 ref 镜像状态，避免事件闭包读到过期值
  const trackIdxRef = useRef(0);
  const isPlayingRef = useRef(false);
  const isDraggingRef = useRef(false);
  const loadTokenRef = useRef(0);
  const visualizerRef = useRef<CubeVisualizer | null>(null);

  // 滚出视口时停掉频谱动画和 3D 渲染
  const inView = useInView(containerRef, { rootMargin: "120px 0px" });

  // 挂载后解码当前曲目硬编码的能量数据
  useEffect(() => {
    visualizerRef.current = getHardcodedVisualizer(trackIdxRef.current);
  }, []);

  // 加载指定曲目；autoplay 时等 canplay 再播。
  // src 完全走命令式管理（不走 React 受控），避免重渲染二次设置 src 触发 load 打断 play() 导致 AbortError
  const loadTrack = useCallback((newIdx: number, autoplay: boolean) => {
    const a = audioRef.current;
    if (!a) return;
    trackIdxRef.current = newIdx;
    setTrackIdx(newIdx);
    visualizerRef.current = getHardcodedVisualizer(newIdx);
    const token = ++loadTokenRef.current;
    a.pause();
    a.src = PLAYLIST[newIdx].src;
    a.load();
    setProgress(0);
    if (autoplay) {
      const onCanPlay = () => {
        a.removeEventListener("canplay", onCanPlay);
        // 过期的加载回调或用户已暂停时不再播放
        if (token !== loadTokenRef.current || !isPlayingRef.current) return;
        a.play().catch((err: DOMException) => {
          // 自动播放被浏览器策略拒绝（NotAllowedError）时回滚 UI，避免假播放状态
          if (err?.name === "NotAllowedError") {
            isPlayingRef.current = false;
            setIsPlaying(false);
          }
        });
      };
      a.addEventListener("canplay", onCanPlay);
    }
  }, []);

  const prevTrack = useCallback(() => {
    loadTrack(
      (trackIdxRef.current - 1 + PLAYLIST.length) % PLAYLIST.length,
      isPlayingRef.current
    );
  }, [loadTrack]);

  const nextTrack = useCallback(() => {
    loadTrack((trackIdxRef.current + 1) % PLAYLIST.length, isPlayingRef.current);
  }, [loadTrack]);

  // 频谱条渲染：只在可见时跑，主题色实时读 DOM，不依赖渲染期快照
  useEffect(() => {
    if (!inView) return;

    const render = () => {
      const canvas = spectrumRef.current;
      const container = containerRef.current;
      if (!canvas || !container) {
        animRef.current = requestAnimationFrame(render);
        return;
      }

      const dpr = window.devicePixelRatio || 1;
      const rect = container.getBoundingClientRect();
      const cw = rect.width;
      const ch = rect.height;
      if (!cw || !ch) {
        animRef.current = requestAnimationFrame(render);
        return;
      }

      // 确保 canvas 尺寸和容器一致
      if (
        canvas.width !== Math.round(cw * dpr) ||
        canvas.height !== Math.round(ch * dpr)
      ) {
        canvas.width = Math.round(cw * dpr);
        canvas.height = Math.round(ch * dpr);
        canvas.style.width = cw + "px";
        canvas.style.height = ch + "px";
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        animRef.current = requestAnimationFrame(render);
        return;
      }
      const W = canvas.width;
      const H = canvas.height;
      const w = W / dpr;
      const h = H / dpr;

      ctx.clearRect(0, 0, W, H);
      ctx.save();
      ctx.scale(dpr, dpr);

      const bufLen = 128;
      // 优先用与播放进度同步的真实频段能量；数据尚未就绪时用合成频谱占位
      const playingNow = isPlayingRef.current;
      const data = new Uint8Array(bufLen);
      const viz = visualizerRef.current;
      const audio = audioRef.current;
      if (playingNow && viz && audio) {
        const bandCount = viz.bands;
        const frameCount = Math.floor(viz.data.length / bandCount);
        if (frameCount > 0 && bandCount > 0) {
          const raw = Math.max(0, audio.currentTime) * viz.fps;
          const i0 = Math.min(frameCount - 1, Math.floor(raw));
          const i1 = Math.min(frameCount - 1, i0 + 1);
          const frac = Math.min(1, Math.max(0, raw - i0));
          const base0 = i0 * bandCount;
          const base1 = i1 * bandCount;
          for (let b = 0; b < bandCount; b++) {
            const v0 = viz.data[base0 + b];
            const v1 = viz.data[base1 + b];
            const value = v0 + (v1 - v0) * frac;
            const lo = Math.max(
              2,
              Math.round(2 * Math.pow(170, b / bandCount))
            );
            const hi = Math.max(
              lo + 1,
              Math.round(2 * Math.pow(170, (b + 1) / bandCount))
            );
            for (let k = lo; k < Math.min(hi, bufLen); k++) data[k] = value;
          }
        }
      } else if (playingNow) {
        const now = performance.now() / 1000;
        const beat = Math.pow(1 - ((now % 0.58) / 0.58), 2);
        for (let i = 0; i < bufLen; i++) {
          const n = i / bufLen;
          const wave =
            0.45 +
            0.3 * Math.sin(now * 2.8 + i * 0.27) +
            0.2 * Math.sin(now * 5.2 - i * 0.11);
          const env = 0.45 + 0.55 * Math.sin(Math.PI * Math.pow(n, 0.7));
          const v = Math.max(0, wave) * env * (0.55 + 0.45 * beat);
          data[i] = Math.min(255, v * 255);
        }
      }

      // 主题切换后颜色立即跟着变（之前只在首帧读一次，切换明暗色后频谱颜色不更新）
      const isDark = document.documentElement.classList.contains("dark");
      const baseLight = isDark ? 85 : 15;
      const lightRange = isDark ? 15 : 20;
      const barW = 5; // 固定条宽
      const segH = h / bufLen;
      const segW = w / bufLen;

      // 左侧（从下往上）
      for (let i = 0; i < bufLen; i++) {
        const v = data[i] / 255;
        const bw = v * barW + 1;
        ctx.fillStyle = `hsla(222, 25%, ${baseLight + v * lightRange}%, ${0.3 + v * 0.7})`;
        ctx.fillRect(0, i * segH, bw, segH);
      }
      // 右侧（从下往上）
      for (let i = 0; i < bufLen; i++) {
        const v = data[bufLen - 1 - i] / 255;
        const bw = v * barW + 1;
        ctx.fillStyle = `hsla(222, 25%, ${baseLight + v * lightRange}%, ${0.3 + v * 0.7})`;
        ctx.fillRect(w - bw, i * segH, bw, segH);
      }
      // 顶部（从左往右）
      for (let i = 0; i < bufLen; i++) {
        const v = data[i] / 255;
        const bh = v * barW + 1;
        ctx.fillStyle = `hsla(222, 25%, ${baseLight + v * lightRange}%, ${0.3 + v * 0.7})`;
        ctx.fillRect(i * segW, 0, segW, bh);
      }
      // 底部（从左往右，画在最底部，被控制栏 z-20 盖住后刚好贴在进度条上方）
      for (let i = 0; i < bufLen; i++) {
        const v = data[bufLen - 1 - i] / 255;
        const bh = v * barW + 1;
        ctx.fillStyle = `hsla(222, 25%, ${baseLight + v * lightRange}%, ${0.3 + v * 0.7})`;
        ctx.fillRect(i * segW, h - bh, segW, bh);
      }

      ctx.restore();
      animRef.current = requestAnimationFrame(render);
    };

    animRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animRef.current);
  }, [inView]);

  const toggle = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    // play() 的 Promise 必须接住，否则快速切换时中断会抛出未捕获的 AbortError
    if (isPlayingRef.current) {
      a.pause();
      isPlayingRef.current = false;
      setIsPlaying(false);
    } else {
      a.play().catch((err: DOMException) => {
        // 自动播放被策略拒绝（NotAllowedError）时回滚 UI，用户再次点击即为有效手势
        if (err?.name === "NotAllowedError") {
          isPlayingRef.current = false;
          setIsPlaying(false);
        }
      });
      isPlayingRef.current = true;
      setIsPlaying(true);
    }
  }, []);

  // 初始音源：挂载后命令式设置一次（preload=metadata，只拉头部，不整首下载）
  useEffect(() => {
    const a = audioRef.current;
    if (a && !a.src) {
      a.src = PLAYLIST[trackIdxRef.current].src;
      a.load();
    }
  }, []);

  // 进度
  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    const onTime = () => {
      if (!isDraggingRef.current) setProgress(a.currentTime);
      setDuration(a.duration || 0);
    };
    const onLoaded = () => setDuration(a.duration || 0);
    a.addEventListener("timeupdate", onTime);
    a.addEventListener("loadedmetadata", onLoaded);
    return () => {
      a.removeEventListener("timeupdate", onTime);
      a.removeEventListener("loadedmetadata", onLoaded);
    };
  }, []);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    // 用 ref 取当前曲目，修复手动切歌后闭包过期导致连播重复的问题
    const onEnd = () => loadTrack((trackIdxRef.current + 1) % PLAYLIST.length, true);
    a.addEventListener("ended", onEnd);
    return () => a.removeEventListener("ended", onEnd);
  }, [loadTrack]);

  // 进度条拖拽（指针事件：鼠标 / 触摸 / 手写笔统一处理）
  const seek = useCallback(
    (clientX: number) => {
      const bar = progressRef.current;
      const a = audioRef.current;
      if (!bar || !a || !duration) return;
      const rect = bar.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      a.currentTime = ratio * duration;
      setProgress(a.currentTime);
    },
    [duration]
  );

  const onBarPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!duration) return;
      const target = e.currentTarget;
      target.setPointerCapture(e.pointerId);
      isDraggingRef.current = true;
      seek(e.clientX);
    },
    [duration, seek]
  );

  const onBarPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isDraggingRef.current) return;
      seek(e.clientX);
    },
    [seek]
  );

  const onBarPointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  }, []);

  const onBarKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const a = audioRef.current;
      if (!a || !duration) return;
      const step = e.shiftKey ? 30 : 5;
      let next: number | null = null;
      if (e.key === "ArrowRight" || e.key === "ArrowUp") next = a.currentTime + step;
      else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = a.currentTime - step;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = duration;
      if (next === null) return;
      e.preventDefault();
      a.currentTime = Math.max(0, Math.min(duration, next));
      setProgress(a.currentTime);
    },
    [duration]
  );

  return (
    <div
      ref={containerRef}
      role="group"
      aria-label={t("ui-music-player.006")}
      className="relative size-full flex flex-col select-none"
    >
      <audio ref={audioRef} preload="metadata" />

      {/* 3D 魔方 */}
      <div className="relative flex-1 min-h-0">
        <Cube3D
          playing={isPlaying}
          active={inView}
          visualizerRef={visualizerRef}
          audioRef={audioRef}
          className="absolute inset-0"
        />
      </div>

      {/* 频谱条覆盖整个容器 */}
      <canvas
        ref={spectrumRef}
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-10"
      />

      {/* 底部控制 */}
      <div className="shrink-0 px-3 py-2 bg-background/70 backdrop-blur-sm border-t border-border/30 relative z-20">
        {/* 进度条：h-5 的命中区比轨道高，触摸也好按 */}
        <div
          ref={progressRef}
          role="slider"
          tabIndex={0}
          aria-label={t("ui-music-player.005")}
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(progress)}
          aria-valuetext={`${fmt(progress)} / ${fmt(duration)}`}
          className="relative h-5 w-full cursor-pointer touch-none group mb-1 flex items-center outline-none focus-visible:ring-2 focus-visible:ring-ring/50 rounded-full"
          onPointerDown={onBarPointerDown}
          onPointerMove={onBarPointerMove}
          onPointerUp={onBarPointerUp}
          onPointerCancel={onBarPointerUp}
          onKeyDown={onBarKeyDown}
        >
          {/* 轨道背景 */}
          <div className="w-full h-1.5 rounded-full bg-muted relative overflow-hidden">
            <div
              className="absolute left-0 top-0 h-full rounded-full bg-primary"
              style={{ width: duration ? `${(progress / duration) * 100}%` : "0%" }}
            />
          </div>
          {/* 拖拽把手 */}
          <div
            className="absolute size-3 rounded-full bg-primary shadow-sm opacity-0 transition-opacity pointer-events-none group-hover:opacity-100 group-focus-visible:opacity-100"
            style={{
              left: duration ? `calc(${(progress / duration) * 100}% - 6px)` : "0px",
              top: "50%",
              transform: "translateY(-50%)",
            }}
          />
        </div>
        <div className="flex justify-between text-[10px] text-muted-foreground mb-1.5 tabular-nums">
          <span>{fmt(progress)}</span>
          <span>{fmt(duration)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="icon"
            className="size-8 shrink-0"
            aria-label={t("ui-music-player.003")}
            onClick={prevTrack}
          >
            <SkipBack className="size-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-9 shrink-0"
            aria-label={isPlaying ? t("ui-music-player.002") : t("ui-music-player.001")}
            onClick={toggle}
          >
            {isPlaying ? <Pause className="size-4" /> : <Play className="size-4" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-8 shrink-0"
            aria-label={t("ui-music-player.004")}
            onClick={nextTrack}
          >
            <SkipForward className="size-3.5" />
          </Button>
          <div className="flex flex-col min-w-0 ml-1">
            <span className="text-xs font-medium truncate">{PLAYLIST[trackIdx].title}</span>
            <span className="text-[10px] text-muted-foreground truncate">
              {trackIdx + 1} / {PLAYLIST.length}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
