"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { apply, homeLinks, siteLinks } from "@/lib/studio-home/content";
import { Logo } from "./Logo";

const FOCUSABLE = "a[href], button:not([disabled])";

/**
 * The fixed header on every public page. On the home page its links jump down
 * the page and the animation engine recolours it per section; elsewhere it is a
 * solid dark bar.
 *
 * On phones the links live in a panel that behaves like a dialog: opening it
 * moves focus inside, Tab stays in the header, and Escape or choosing a link
 * closes it.
 */
export function SiteHeader({ home = false }: { home?: boolean }) {
  const pathname = usePathname();
  // The page the menu was opened on, so it closes by itself when the page changes.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;
  const header = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const links = home ? homeLinks : siteLinks;

  const close = useCallback(() => setOpenAt(null), []);

  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        button.current?.focus();
        return;
      }
      if (e.key !== "Tab") return;
      const items = [...(header.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])].filter((el) => el.offsetParent !== null);
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [open, close]);

  const item = (link: { label: string; href: string }, className: string, onClick?: () => void) =>
    link.href.startsWith("#") ? (
      <a key={link.href} className={className} href={link.href} onClick={onClick}>{link.label}</a>
    ) : (
      <Link key={link.href} className={className} href={link.href} onClick={onClick} aria-current={link.href === pathname ? "page" : undefined}>
        {link.label}
      </Link>
    );

  return (
    <header ref={header} className={`bar two${home ? "" : " solid"}${open ? " open" : ""}`}>
      {home ? (
        <a className="logo" href="#top" aria-label="Phistream, back to top"><Logo /></a>
      ) : (
        <Link className="logo" href="/" aria-label="Phistream, home page"><Logo /></Link>
      )}
      <nav aria-label="Primary">
        <span className="links">{links.map((l) => item(l, "lnk"))}</span>
        <Link className="lnk" href={apply.href} aria-current={pathname === apply.href ? "page" : undefined}>Apply</Link>
        <button
          ref={button}
          type="button"
          className="menu"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpenAt(open ? null : pathname)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </nav>
      {open ? (
        <div id="site-menu" ref={panel} className="panel" data-lenis-prevent>
          <nav aria-label="Menu">
            {links.map((l) => item(l, "", close))}
            {item({ label: apply.button, href: apply.href }, "", close)}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
