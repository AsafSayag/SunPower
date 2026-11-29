import BeforeAfter from "@/components/home/BeforeAfter";
import type { Img } from "@/lib/site";

export type GalleryItem = { after: Img; before: Img; caption: string };

/** Comparison sliders with their captions. `as` keeps the caption's original role in the outline.
    The gallery is the target of links to "#projects"; a pair without a caption shows none. */
export default function Gallery({ items, as: Caption = "p" }: { items: GalleryItem[]; as?: "h3" | "p" }) {
  return (
    <div className="gallery" id="projects">
      {items.map((item) => (
        <figure key={item.before.src} className="gallery-item reveal">
          <BeforeAfter before={item.before} after={item.after} />
          {item.caption && (
            <figcaption>
              <Caption className="gallery-caption">{item.caption}</Caption>
            </figcaption>
          )}
        </figure>
      ))}
    </div>
  );
}
