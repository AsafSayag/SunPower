import type { ImgHTMLAttributes } from "react";

/* Every photo in /public/media has an AVIF copy next to it under the same name (<name>.avif for
   <name>.jpg, .png or .webp), usually half the weight or less. Every current browser takes the AVIF;
   the original stays as the fallback and as the address search engines already know. */

/** The AVIF copies of a src or srcset in /media. */
export const avifOf = (set: string) => set.replace(/\.(jpe?g|png|webp)(?=\s|,|$)/gi, ".avif");

/** Runs in <head>: an image whose AVIF srcset cannot be shown drops it and loads its `src` instead. */
export const AVIF_FALLBACK = `document.addEventListener("error",function(e){var t=e.target;if(t&&t.tagName==="IMG"&&/\\.avif/.test(t.srcset))t.removeAttribute("srcset")},true);`;

const inMedia = (set: string) => set.split(",").every((s) => s.trim().startsWith("/media/"));

type Props = ImgHTMLAttributes<HTMLImageElement> & {
  src: string;
  /** An AVIF srcset of its own, where the copies are not simply <name>.avif (the client logos) */
  avif?: string;
};

/** An <img> that takes the AVIF copy when it comes from /media.
    A page's main image (fetchPriority "high") is offered it through a <picture>, which takes no box
    (.media-picture in globals.css). Every other image names the AVIF in its own srcset: Safari asks for
    a <picture>'s <source> the moment the page opens, loading="lazy" or not, so on an iPhone every photo
    of the page used to come down together with the hero (16.12.2026). A browser without AVIF fails on
    the srcset and falls back to `src` (AVIF_FALLBACK, in the layout's <head>). */
export default function MediaImg({ avif, srcSet, sizes, ...img }: Props) {
  const set = srcSet || img.src;
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
  const el = <img srcSet={srcSet || undefined} sizes={srcSet ? sizes : undefined} {...img} />;
  if (!avif && !inMedia(set)) return el;
  const copies = avif ?? avifOf(set);
  const copySizes = avif || srcSet ? sizes : undefined;
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
  if (img.fetchPriority !== "high") return <img sizes={copySizes} {...img} srcSet={copies} />;
  return (
    <picture className="media-picture">
      <source type="image/avif" srcSet={copies} sizes={copySizes} />
      {el}
    </picture>
  );
}
