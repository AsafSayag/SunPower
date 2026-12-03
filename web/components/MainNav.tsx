"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LinkItem } from "@/lib/site";

type Item = LinkItem & { children?: LinkItem[] };

/** A path as the menu compares it: decoded, with one trailing slash. */
const norm = (p: string) => {
  let s = p.split(/[?#]/)[0];
  try {
    s = decodeURIComponent(s);
  } catch {}
  return s.endsWith("/") ? s : `${s}/`;
};

/** The header menu. The page the visitor is on is marked as the current one (aria-current, styled
    in globals.css): the home page only on itself, any other link also on the pages under it (an
    article under the knowledge centre). A service page marks its item in the submenu and
    "השירותים שלנו" too. Rendered on the server with the page's path, so the mark is there from the start. */
export default function MainNav({ items }: { items: Item[] }) {
  const here = norm(usePathname() ?? "/");
  const current = (href: string) => {
    const h = norm(href);
    return h === "/" ? here === "/" : here === h || here.startsWith(h);
  };

  return (
    <nav className="main-nav" aria-label="ניווט ראשי">
      <ul>
        {items.map((item) => {
          if (!item.children) {
            return (
              <li key={item.href}>
                <Link href={item.href} className="nav-link" aria-current={current(item.href) ? "page" : undefined}>
                  {item.text}
                </Link>
              </li>
            );
          }
          const inside = item.children.some((c) => current(c.href));
          return (
            <li key={item.text} className="has-sub" data-current={inside || undefined}>
              <button type="button" className="nav-link" aria-haspopup="true">
                {item.text}
              </button>
              <ul className="sub-nav">
                {item.children.map((c) => (
                  <li key={c.href}>
                    <Link href={c.href} aria-current={current(c.href) ? "page" : undefined}>
                      {c.text}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
