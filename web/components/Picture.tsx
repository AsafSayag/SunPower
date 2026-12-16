import type { Img } from "@/lib/site";
import MediaImg from "@/components/MediaImg";

/* Plain <img> on purpose: the source sets were prepared at conversion time and the
   original upload path stays in `src`, so image URLs match the old site. Photos from /media are
   offered as AVIF first (MediaImg). */
/** `eager` marks the page's main image (high fetch priority). `priority="eager"` only skips lazy loading,
    and still lets the page's main content come first.
    `avif` is an AVIF srcset of its own, where the copies are not simply <name>.avif. */
export default function Picture({ image, sizes, eager = false, priority, className, avif }: { image: Img; sizes: string; eager?: boolean; priority?: "eager"; className?: string; avif?: string }) {
  return (
    <MediaImg
      src={image.src}
      srcSet={image.srcset || undefined}
      sizes={sizes}
      avif={avif}
      alt={image.alt}
      width={image.width}
      height={image.height}
      className={className}
      decoding="async"
      {...(eager ? { fetchPriority: "high" as const } : priority ? { fetchPriority: "low" as const } : { loading: "lazy" as const })}
    />
  );
}
