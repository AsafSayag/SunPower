export type MosaicItem = { title: string; text: string; photo: { src: string; srcSet: string } };

/** A page's service cards as a photo mosaic, full width, every service always in view: squares
    beside one tall tile (the last service), split by thin white lines. Each tile shows its photo
    under a shade with the service's name at the foot; under the pointer, or when tapped or reached
    with the keyboard, the shade deepens and the card's text opens under the name. The tiles keep the
    cards' headings and text, so the page reads and indexes as before. */
export default function ServiceMosaic({ items }: { items: MosaicItem[] }) {
  return (
    <ul className="mosaic">
      {items.map((it) => (
        // Focusable so a tap on a phone, or Tab, opens the text as the pointer does.
        <li key={it.title} className="mosaic-tile reveal" tabIndex={0}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={it.photo.src} srcSet={it.photo.srcSet} sizes="(min-width: 48rem) 40vw, 100vw" alt="" loading="lazy" decoding="async" />
          <div className="mosaic-text">
            <h3 className="mosaic-title">{it.title}</h3>
            <p className="mosaic-summary">{it.text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
