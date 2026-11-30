import Link from "next/link";
import MainNav from "@/components/MainNav";
import Picture from "@/components/Picture";
import { logo, nav } from "@/lib/site";

/* The logo on the right, the menu in the middle of the header, and the contact button on the left. */
export default function SiteHeader() {
  const contact = nav.find((n) => n.text === "צרו קשר");
  const items = nav.filter((n) => n !== contact);

  return (
    <header className="site-header">
      <div className="container-x header-row">
        <Link href="/" className="header-logo" aria-label="סאן פאוור, לדף הבית">
          <Picture image={{ ...logo, alt: "" }} sizes="140px" priority="eager" />
        </Link>
        <input type="checkbox" id="nav-toggle" className="nav-toggle-input" aria-label="פתיחת התפריט" />
        <label htmlFor="nav-toggle" className="nav-toggle" aria-hidden="true">
          <span />
        </label>
        <MainNav items={items} />
        <div className="header-actions">
          {contact && (
            <Link href={contact.href} className="btn btn--primary">
              {contact.text}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
