import type { ImgHTMLAttributes } from "react";

/* Every photo in /public/media has an AVIF copy next to it under the same name (<name>.avif for
   <name>.jpg, .png or .webp), usually half the weight or less. Every current browser takes the AVIF;
   the original stays as the fallback and as the address search engines already know. */

/** The AVIF copies of a src or srcset in /media. */
export const avifOf = (set: string) => set.replace(/\.(jpe?g|png|webp)(?=\s|,|$)/gi, ".avif");

const inMedia = (set: string) => set.split(",").every((s) => s.trim().startsWith("/media/"));

type Props = ImgHTMLAttributes<HTMLImageElement> & {
  src: string;
  /** An AVIF srcset of its own, where the copies are not simply <name>.avif (the client logos) */
  avif?: string;
};

/** An <img>, offered first as AVIF when it comes from /media. The <picture> around it takes no box
    (.media-picture in globals.css), so the image is laid out exactly as a bare <img>. */
export default function MediaImg({ avif, srcSet, sizes, ...img }: Props) {
  const set = srcSet || img.src;
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
  const el = <img srcSet={srcSet || undefined} sizes={srcSet ? sizes : undefined} {...img} />;
  if (!avif && !inMedia(set)) return el;
  return (
    <picture className="media-picture">
      <source type="image/avif" srcSet={avif ?? avifOf(set)} sizes={avif || srcSet ? sizes : undefined} />
      {el}
    </picture>
  );
}
