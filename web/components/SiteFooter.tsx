import Link from "next/link";
import HeroField from "@/components/HeroField";
import Picture from "@/components/Picture";
import { CookieSettingsButton } from "@/components/CookieNotice";
import { TERMS_PATH } from "@/content/terms";
import { footerGroups, footerLegal, headerContact, home, logo, type LinkItem } from "@/lib/site";

const isInternal = (href: string) => href.startsWith("/");
const isNumber = (text: string) => /^[\d\s-]+/.test(text);

/* The phone lines of the footer (Ili's and Orian's numbers) give way to one WhatsApp line, at the
   client's request (07.12.2026); it opens the same chat as the floating button. */
const whatsapp = headerContact.find((l) => l.href.includes("wa.me"));
const footerLinks = (links: LinkItem[]): LinkItem[] => {
  const at = links.findIndex((l) => l.href.startsWith("tel:"));
  if (at < 0) return links;
  const rest = links.filter((l) => !l.href.startsWith("tel:"));
  if (whatsapp) rest.splice(at, 0, { href: whatsapp.href, text: "לשיחה בווטסאפ" });
  return rest;
};

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <HeroField />
      <div className="container-x">
        <div className="footer-grid">
          <div className="footer-brand">
            <Picture image={{ ...logo, alt: "לוגו סאן פאוור" }} sizes="160px" />
            {home && <p>{home.tagline}</p>}
          </div>
          {footerGroups.map((group) => (
            <div key={group.title}>
              <p className="footer-title">{group.title}</p>
              <ul>
                {footerLinks(group.links).map((l) => (
                  <li key={l.href + l.text}>
                    {isInternal(l.href) ? (
                      <Link href={l.href}>{l.text}</Link>
                    ) : (
                      <a href={l.href} {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                        {isNumber(l.text) ? <bdi>{l.text}</bdi> : l.text}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="footer-bottom">
          <span>© SunPower</span>
          <Link href={TERMS_PATH}>תקנון</Link>
          {footerLegal.map((l) => (
            <Link key={l.href} href={l.href}>
              {l.text}
            </Link>
          ))}
          <CookieSettingsButton />
          <span className="footer-credit" lang="en" dir="ltr">
            Built by ASdigital
          </span>
        </div>
      </div>
    </footer>
  );
}
