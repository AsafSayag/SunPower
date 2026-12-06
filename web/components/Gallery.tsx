import { Fragment } from "react";
import BeforeAfter from "@/components/home/BeforeAfter";
import GalleryRow from "@/components/GalleryRow";
import type { Img } from "@/lib/site";

export type GalleryItem = { after: Img; before: Img; caption: string };

/** Comparison sliders with their captions. `as` keeps the caption's original role in the outline.
    The gallery is the target of links to "#projects"; a pair without a caption shows none.
    With `lead` (`match` is part of one pair's caption), that pair stands alone, wide, and the others
    follow in a row that scrolls sideways (GalleryRow); without it, every pair sits on one grid.
    The lead may bring its own sharper, wide photos for that frame (`before`, `after`). */
export type GalleryLead = { match: string; before?: Img; after?: Img };
export default function Gallery({ items, as: Caption = "p", lead }: { items: GalleryItem[]; as?: "h3" | "p"; lead?: GalleryLead }) {
  const first = lead ? items.findIndex((item) => item.caption.includes(lead.match)) : -1;
  const figure = (item: GalleryItem, className: string, sizes?: string) => (
    <figure className={className}>
      <BeforeAfter before={item.before} after={item.after} sizes={sizes} />
      {item.caption && (
        <figcaption>
          <Caption className="gallery-caption">{item.caption}</Caption>
        </figcaption>
      )}
    </figure>
  );
  if (first < 0) {
    return (
      <div className="gallery" id="projects">
        {items.map((item) => (
          <Fragment key={item.before.src}>{figure(item, "gallery-item reveal")}</Fragment>
        ))}
      </div>
    );
  }
  return (
    <div className="gallery gallery--lead" id="projects">
      {figure(
        { ...items[first], before: lead?.before ?? items[first].before, after: lead?.after ?? items[first].after },
        "gallery-item gallery-item--lead reveal",
        "(max-width: 75rem) 100vw, 75rem",
      )}
      <GalleryRow label="פרויקטים נוספים">
        {items
          .filter((_, i) => i !== first)
          .map((item) => (
            <li key={item.before.src}>{figure(item, "gallery-item", "(max-width: 48rem) 80vw, 22rem")}</li>
          ))}
      </GalleryRow>
    </div>
  );
}
