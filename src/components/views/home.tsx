"use client";

import { useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Download,
  Users,
} from "lucide-react";
import { useT } from "@/components/locale-provider";
import { localePath, type LocaleCode } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { GithubIcon } from "@/components/github-icon";
import { VerityModel } from "@/components/verity-model";
import { MusicPlayer } from "@/components/music-player";
import { Reveal } from "@/components/reveal";
import {
  ChapterIndex,
  ChapterSection,
  type ChapterMeta,
} from "@/components/home/chapter";
import { ShotFrame } from "@/components/home/shot-frame";
import { ZeroDeps } from "@/components/home/zero-deps";
import { ModelLibrary } from "@/components/home/model-library";
import { CliDemo } from "@/components/home/cli-demo";
import { LyricDemo } from "@/components/home/lyric-demo";
import { SiteFooter } from "@/components/home/site-footer";

const GITHUB = "https://github.com/xzy4260/verity-cn";

/** 截图里带 Free 标记的服务商；其余只列名字，不替它们背书 */
const PROVIDERS: { name: string; free?: boolean }[] = [
  { name: "Agnes", free: true },
  { name: "NVIDIA NIM", free: true },
  { name: "Qwen 开放平台", free: true },
  { name: "Kilo" },
  { name: "Cloudflare Workers AI", free: true },
  { name: "Shiftcore Recalling v2", free: true },
  { name: "GLM-4-Flash" },
];

/** 全新配置界面的六个分区（截图左侧导航） */
const SECTIONS = ["page.196", "page.197", "page.198", "page.199", "page.200", "page.201"];

export function HomeView({ locale }: { locale: LocaleCode }) {
  const t = useT();
  const L = (href: string) => localePath(locale, href);

  const chapters = useMemo<ChapterMeta[]>(
    () => [
      {
        id: "setup",
        index: "01",
        eyebrow: t("page.115"),
        title: t("page.116"),
        desc: t("page.117"),
        bullets: [t("page.118"), t("page.119"), t("page.120")],
      },
      {
        id: "config",
        index: "02",
        eyebrow: t("page.125"),
        title: t("page.126"),
        desc: t("page.127"),
        bullets: [t("page.128"), t("page.129"), t("page.130")],
      },
      {
        id: "ai",
        index: "03",
        eyebrow: t("page.132"),
        title: t("page.133"),
        desc: t("page.134"),
        bullets: [t("page.135"), t("page.136"), t("page.137")],
      },
      {
        id: "music",
        index: "04",
        eyebrow: t("page.142"),
        title: t("page.143"),
        desc: t("page.144"),
        bullets: [t("page.145"), t("page.146"), t("page.147")],
      },
      {
        id: "chat",
        index: "05",
        eyebrow: t("page.153"),
        title: t("page.154"),
        desc: t("page.155"),
        bullets: [t("page.156"), t("page.157"), t("page.158")],
      },
      {
        id: "local",
        index: "06",
        eyebrow: t("page.163"),
        title: t("page.164"),
        desc: t("page.165"),
        bullets: [t("page.166"), t("page.167"), t("page.168")],
      },
      {
        id: "feedback",
        index: "07",
        eyebrow: t("page.172"),
        title: t("page.173"),
        desc: t("page.174"),
      },
    ],
    [t]
  );

  const indexItems = useMemo(
    () => chapters.map((c) => ({ id: c.id, index: c.index, title: c.eyebrow })),
    [chapters]
  );

  const steps = useMemo(
    () => [
      { n: "01", title: t("page.074"), desc: t("page.075") },
      { n: "02", title: t("page.076"), desc: t("page.077") },
      { n: "03", title: t("page.078"), desc: t("page.079") },
    ],
    [t]
  );

  const faqs = useMemo(
    () => [
      { q: t("page.009"), a: t("page.010") },
      { q: t("page.011"), a: t("page.012") },
      { q: t("page.013"), a: t("page.014") },
      { q: t("page.015"), a: t("page.016") },
      { q: t("page.179"), a: t("page.180") },
      { q: t("page.181"), a: t("page.182") },
      { q: t("page.183"), a: t("page.184") },
    ],
    [t]
  );

  const moreFeatures = useMemo(
    () => [
      t("page.047"),
      t("page.049"),
      t("page.054"),
      t("page.056"),
      t("page.064"),
      t("page.066"),
      t("page.068"),
      t("page.070"),
    ],
    [t]
  );

  const [setup, config, ai, music, chat, local, feedback] = chapters;

  return (
    <main className="flex-1">
      {/* ============ Hero ============ */}
      <section className="relative overflow-hidden border-b bg-gradient-to-b from-background/80 to-background">
        {/* 辉光：始终显示，移动端全宽；网格：lg 起才显示，仅覆盖左侧文字区 */}
        <div
          className="pointer-events-none absolute top-0 left-0 z-10 h-full w-full lg:w-1/2"
          style={{
            maskImage: "linear-gradient(to bottom, #000 0%, #000 70%, transparent 100%)",
            WebkitMaskImage: "linear-gradient(to bottom, #000 0%, #000 70%, transparent 100%)",
          }}
          aria-hidden="true"
        >
          <div className="absolute inset-0 glow-top" />
          <div className="absolute inset-0 bg-grid hidden lg:block" />
        </div>
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid items-center gap-8 lg:grid-cols-[1fr_1fr] lg:gap-12">
            {/* 左侧：标题 + 标语 + 按钮 */}
            <div className="flex flex-col gap-6">
              <Reveal>
                <Badge
                  variant="secondary"
                  className="w-fit gap-2 border-border/60 py-1 pl-2 pr-3"
                >
                  <span className="relative flex size-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                    <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
                  </span>
                  {t("page.019")}
                </Badge>
              </Reveal>

              <Reveal delay={60}>
                <div className="flex items-center gap-4">
                  <Image
                    src="/verity-icon.png"
                    alt="Verity"
                    width={56}
                    height={56}
                    className="size-12 rounded-xl shadow-lg ring-1 ring-border/50 sm:size-14"
                    priority
                  />
                  <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                    Verity-cn
                  </h1>
                </div>
              </Reveal>

              <Reveal delay={120}>
                <p className="max-w-lg text-lg leading-relaxed text-muted-foreground">
                  {t("page.020")}
                  <br />
                  <span className="text-base">{t("page.021")}</span>
                </p>
              </Reveal>

              <Reveal delay={180}>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Button size="lg" className="group" render={<Link href={L("/docs")} />}>
                    {t("page.022")}
                    <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="group"
                    render={<Link href={L("/download")} />}
                  >
                    <Download className="size-4" />
                    {t("page.023")}
                  </Button>
                </div>
              </Reveal>

              <Reveal delay={240}>
                <div className="flex flex-wrap gap-2 pt-2">
                  {[t("page.106"), t("page.107"), t("page.108"), t("page.109")].map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center rounded-full border border-border/60 bg-background/60 px-3 py-1 text-xs font-medium text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </Reveal>
            </div>

            {/* 右侧：音乐频谱 + 3D 模型（移动端纵向堆叠，sm 起双列） */}
            <Reveal delay={60} className="lg:-mr-8">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="relative h-72 overflow-hidden rounded-2xl border border-border/50 bg-gradient-to-br from-background to-muted/30 shadow-2xl sm:aspect-square sm:h-auto">
                  <MusicPlayer />
                </div>
                <div className="relative h-72 overflow-hidden rounded-2xl border border-border/50 bg-gradient-to-br from-background to-muted/30 shadow-2xl sm:aspect-square sm:h-auto">
                  <VerityModel />
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ============ 信任条 ============ */}
      <section className="border-b bg-muted/20">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <p className="text-center text-sm font-medium text-muted-foreground">
            {t("page.029")}
          </p>
        </div>
      </section>

      {/* ============ 旅程总览 ============ */}
      <section className="bg-muted/20">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <Reveal className="max-w-2xl">
            <p className="text-sm font-medium text-muted-foreground">{t("page.112")}</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              {t("page.113")}
            </h2>
            <p className="mt-4 text-muted-foreground">{t("page.114")}</p>
          </Reveal>
          <Reveal delay={80} className="mt-8 lg:mt-10">
            <ChapterIndex items={indexItems} label={t("page.185")} />
          </Reveal>
        </div>
      </section>

      {/* ============ 01 装上就跑 ============ */}
      <ChapterSection meta={setup} total={chapters.length}>
        <Reveal>
          <ZeroDeps />
        </Reveal>
        <Reveal delay={60}>
          <div className="grid gap-4 sm:grid-cols-3">
            {steps.map((step) => (
              <div
                key={step.n}
                className="h-full rounded-xl border border-border/60 bg-card p-5"
              >
                <span className="font-mono text-xs tracking-widest text-muted-foreground">
                  {step.n}
                </span>
                <h3 className="mt-2 font-semibold">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </ChapterSection>

      {/* ============ 02 配置界面 ============ */}
      <ChapterSection meta={config} total={chapters.length} className="bg-muted/20">
        <Reveal>
          <ShotFrame
            src="/home/config-home.webp"
            alt={t("page.131")}
            width={854}
            height={480}
            label="settings"
            caption={t("page.131")}
          />
        </Reveal>
        <Reveal delay={60}>
          <div className="rounded-xl border border-border/60 bg-card p-4 sm:p-5">
            <p className="text-sm font-medium">{t("page.202")}</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {SECTIONS.map((key) => (
                <li
                  key={key}
                  className="rounded-lg border border-border/60 bg-background/60 px-2.5 py-1 text-xs text-muted-foreground"
                >
                  {t(key)}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </ChapterSection>

      {/* ============ 03 多平台 AI ============ */}
      <ChapterSection meta={ai} total={chapters.length}>
        <Reveal>
          <ShotFrame
            src="/home/ai-providers.webp"
            alt={t("page.138")}
            width={854}
            height={480}
            label="ai-settings"
            caption={t("page.138")}
          />
        </Reveal>
        <Reveal delay={40}>
          <ul className="flex flex-wrap gap-2">
            {PROVIDERS.map((p) => (
              <li
                key={p.name}
                className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-background/60 px-3 py-1 text-xs"
              >
                <span className="font-medium">{p.name}</span>
                {p.free ? (
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                    {t("page.140")}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={80}>
          <div className="rounded-xl border border-border/60 bg-card p-4 sm:p-5">
            <p className="text-sm font-medium">{t("page.141")}</p>
            <dl className="mt-3 space-y-2 font-mono text-xs">
              <div className="flex gap-3">
                <dt className="w-20 shrink-0 text-muted-foreground">base_url</dt>
                <dd className="min-w-0 break-all">https://api.example.com/v1</dd>
              </div>
              <div className="flex gap-3">
                <dt className="w-20 shrink-0 text-muted-foreground">api_key</dt>
                <dd className="min-w-0 break-all">sk-••••••••••••</dd>
              </div>
              <div className="flex gap-3">
                <dt className="w-20 shrink-0 text-muted-foreground">model</dt>
                <dd className="min-w-0 break-all">your-model</dd>
              </div>
            </dl>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              {t("page.193")}
            </p>
          </div>
        </Reveal>
        <Reveal delay={120}>
          <ShotFrame
            src="/home/web-search.webp"
            alt={t("page.139")}
            width={680}
            height={230}
            label="web-search"
            caption={t("page.139")}
          />
        </Reveal>
      </ChapterSection>

      {/* ============ 04 音乐 ============ */}
      <ChapterSection meta={music} total={chapters.length} className="bg-muted/20">
        <Reveal>
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] sm:items-start">
            <div className="order-2 space-y-4 sm:order-1">
              <ShotFrame
                src="/home/music-qr-login.webp"
                alt={t("page.148")}
                width={854}
                height={480}
                label="account"
                caption={t("page.148")}
                sizes="(max-width: 640px) 100vw, 40vw"
              />
              <LyricDemo />
            </div>
            <div className="order-1 sm:order-2">
              <ShotFrame
                src="/home/lyrics-gradient.webp"
                alt={t("page.149")}
                width={585}
                height={954}
                label="lyrics"
                caption={t("page.149")}
                className="mx-auto max-w-[320px] sm:max-w-none"
                sizes="(max-width: 640px) 320px, 28vw"
              />
            </div>
          </div>
        </Reveal>
      </ChapterSection>

      {/* ============ 05 聊天栏 CLI ============ */}
      <ChapterSection meta={chat} total={chapters.length}>
        <Reveal>
          <ShotFrame
            src="/home/chat-cli.webp"
            alt={t("page.159")}
            width={680}
            height={230}
            label="chat-cli"
            caption={t("page.159")}
          />
        </Reveal>
        <Reveal delay={60}>
          <CliDemo />
        </Reveal>
      </ChapterSection>

      {/* ============ 06 本地推理 ============ */}
      <ChapterSection meta={local} total={chapters.length} className="bg-muted/20">
        <Reveal>
          <ModelLibrary />
        </Reveal>
      </ChapterSection>

      {/* ============ 07 反馈 ============ */}
      <ChapterSection meta={feedback} total={chapters.length}>
        <Reveal>
          <div className="grid gap-4 sm:grid-cols-2">
            <a
              href={`${GITHUB}/issues`}
              target="_blank"
              rel="noreferrer"
              className="group rounded-xl border border-border/60 bg-card p-5 transition-colors hover:border-foreground/15"
            >
              <div className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <GithubIcon className="size-4" />
                </span>
                <span className="min-w-0 font-semibold">{t("page.175")}</span>
                <ArrowUpRight
                  className="ml-auto size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {t("page.194")}
              </p>
              <p className="mt-2 truncate font-mono text-xs text-muted-foreground">
                github.com/xzy4260/verity-cn/issues
              </p>
            </a>
            <div className="rounded-xl border border-border/60 bg-card p-5">
              <div className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Users className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 font-semibold">{t("page.176")}</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {t("page.195")}
              </p>
              <p className="mt-2 font-mono text-xs text-muted-foreground">{t("page.177")}</p>
            </div>
          </div>
        </Reveal>
        <Reveal delay={60}>
          <div className="rounded-xl border border-border/60 bg-card p-4 sm:p-5">
            <p className="text-sm font-medium">{t("page.203")}</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {moreFeatures.map((f) => (
                <li
                  key={f}
                  className="rounded-lg border border-border/60 bg-background/60 px-2.5 py-1 text-xs text-muted-foreground"
                >
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </ChapterSection>

      {/* ============ FAQ ============ */}
      <section className="border-t bg-muted/20">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <Reveal>
            <p className="text-sm font-medium text-muted-foreground">{t("page.083")}</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">FAQ</h2>
          </Reveal>

          <Reveal delay={120}>
            <Accordion className="mt-10 w-full lg:mt-12">
              {faqs.map((f) => (
                <AccordionItem key={f.q} value={f.q}>
                  <AccordionTrigger>{f.q}</AccordionTrigger>
                  <AccordionContent>{f.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Reveal>
        </div>
      </section>

      {/* ============ CTA ============ */}
      <section className="relative overflow-hidden border-t">
        <div className="pointer-events-none absolute inset-0 -z-10 glow-top opacity-40" aria-hidden="true" />
        <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8 lg:py-24">
          <Reveal>
            <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              {t("page.084")}
            </h2>
            <p className="mt-4 text-muted-foreground">{t("page.085")}</p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button size="lg" className="group" render={<Link href={L("/download")} />}>
                <Download className="size-4" />
                {t("page.178")}
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="group"
                render={<Link href={L("/docs")} />}
              >
                {t("page.022")}
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Button>
              <Button
                size="lg"
                variant="ghost"
                render={<Link href={GITHUB} target="_blank" rel="noreferrer" />}
              >
                <GithubIcon className="size-4" />
                GitHub
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============ 页脚 ============ */}
      <SiteFooter locale={locale} />
    </main>
  );
}
