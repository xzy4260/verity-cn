import Image from "next/image";
import Link from "next/link";
import { useT } from "@/components/locale-provider";
import { localePath, type LocaleCode } from "@/lib/i18n";

const LINKS: { href: string; site: string; key: string; icon?: string }[] = [
  { href: "https://www.minecraft.net/", site: "minecraft.net", key: "page.094", icon: "/links/minecraft.png" },
  { href: "https://zh.minecraft.wiki/", site: "zh.minecraft.wiki", key: "page.095", icon: "/links/minecraft-wiki.png" },
  { href: "https://www.mcmod.cn/", site: "mcmod.cn", key: "page.096", icon: "/links/mcmod.ico" },
  { href: "https://foldcraftlauncher.cn/", site: "foldcraftlauncher.cn", key: "page.097", icon: "/links/fcl.avif" },
  { href: "https://hmcl.huangyuhui.net/", site: "hmcl.huangyuhui.net", key: "page.098", icon: "/links/hmcl.ico" },
  { href: "https://meloong.com/pcl", site: "meloong.com/pcl", key: "page.099", icon: "/links/pcl2.png" },
  { href: "https://xmcl.app/", site: "xmcl.app", key: "page.100", icon: "/links/xmcl.svg" },
  { href: "https://www.zalithlauncher.cn/", site: "zalithlauncher.cn", key: "page.101", icon: "/links/zalith.webp" },
  { href: "https://link.notfy.cn/", site: "link.notfy.cn", key: "page.092", icon: "/links/notfy.ico" },
  { href: "https://veritycn.site/", site: "veritycn.site", key: "page.091" },
];

/** 站点页脚：友情链接 + 主导航 + 版权说明（原本就挂在主页上） */
export function SiteFooter({ locale }: { locale: LocaleCode }) {
  const t = useT();
  const L = (href: string) => localePath(locale, href);

  return (
    <footer className="border-t">
      <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <p className="text-sm font-medium text-muted-foreground">{t("page.093")}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              target="_blank"
              rel="noreferrer"
              className="group flex items-center gap-3 rounded-xl border px-4 py-3 transition-colors hover:border-foreground/15"
            >
              {l.icon ? (
                <Image
                  src={l.icon}
                  alt=""
                  aria-hidden="true"
                  width={20}
                  height={20}
                  className="size-5 shrink-0 rounded object-contain"
                />
              ) : null}
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium group-hover:text-primary">
                  {t(l.key)}
                </span>
                <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                  {l.site}
                </span>
              </span>
            </a>
          ))}
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="flex items-center gap-2">
          <Image
            src="/verity.png"
            alt="Verity"
            width={20}
            height={20}
            className="rounded"
          />
          <span className="text-sm font-semibold">Verity-cn</span>
        </div>
        <nav className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          <Link href={L("/docs")} className="hover:text-foreground">
            {t("page.087")}
          </Link>
          <Link href={L("/download")} className="hover:text-foreground">
            {t("page.088")}
          </Link>
          <Link href={L("/changelog")} className="hover:text-foreground">
            {t("page.089")}
          </Link>
          <Link
            href="https://github.com/xzy4260/verity-cn"
            target="_blank"
            rel="noreferrer"
            className="hover:text-foreground"
          >
            GitHub
          </Link>
        </nav>
        <p className="text-xs text-muted-foreground">{t("page.090")}</p>
      </div>
    </footer>
  );
}
