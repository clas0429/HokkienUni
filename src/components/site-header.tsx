"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SiteIcon } from "@/components/site-icon";

const links = [
  { href: "/", label: "首頁", icon: "home" },
  { href: "/stories", label: "故事清單", icon: "book" },
  { href: "/favorites", label: "收藏台詞", icon: "bookmark" },
  { href: "/settings", label: "設定", icon: "settings" },
] as const;
const prefetch = process.env.NEXT_PUBLIC_GITHUB_PAGES === "true" ? false : undefined;

export function SiteHeader() {
  const pathname = usePathname().replace(/\/$/, "") || "/";

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link className="site-brand" href="/" prefetch={prefetch} aria-label="HokkienUni 首頁">
          <span className="site-brand-mark"><SiteIcon name="book" /></span>
          <span><strong>HokkienUni</strong><small>閩南語故事遊戲</small></span>
        </Link>
        <nav className="site-nav" aria-label="主要導覽">
          {links.map(({ href, label, icon }) => {
            const isCurrent = pathname === href;
            const isSection = href === "/stories" && pathname.startsWith("/stories/");
            return (
              <Link key={href} href={href} prefetch={prefetch} aria-current={isCurrent ? "page" : isSection ? "location" : undefined}>
                <SiteIcon name={icon} />{label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
