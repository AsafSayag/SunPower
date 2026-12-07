import MediaImg from "@/components/MediaImg";

export type ServiceItem = { title: string; text: string; photo: { src: string; srcSet: string; focus?: string } };

/** A page's service cards as light tiles, each with its photo, name and text always in view (no
    hover or tap needed). The first and the last tile run two columns wide on a wide screen, so the
    seven services fill three even rows; two columns on a tablet (the first wide), one on a phone.
    The tiles keep the cards' headings and text, so the page reads and indexes as before. */
export default function ServiceBento({ items }: { items: ServiceItem[] }) {
  return (
    <ul className="svc-bento">
      {items.map((it) => (
        <li key={it.title} className="svc-bento-tile reveal">
          <MediaImg src={it.photo.src} srcSet={it.photo.srcSet} sizes="(min-width: 62rem) 50vw, (min-width: 48rem) 50vw, 100vw" alt="" loading="lazy" decoding="async" style={it.photo.focus ? { objectPosition: it.photo.focus } : undefined} />
          <div className="svc-bento-text">
            <h3 className="h3">{it.title}</h3>
            <p>{it.text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
