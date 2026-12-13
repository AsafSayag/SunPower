import Link from "next/link";
import { Fragment } from "react";
import { resolveTarget } from "@/lib/knowledge";

/** Renders a text string that may contain [label](target) links, **bold** and __underline__. */
export default function RichText({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|__[^_]+__)/g);
  return (
    <>
      {parts.map((part, i) => {
        const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (link)
          return (
            <Link key={i} href={resolveTarget(link[2])}>
              {link[1]}
            </Link>
          );
        if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={i}>{part.slice(2, -2)}</strong>;
        if (/^__[^_]+__$/.test(part)) return <u key={i}>{part.slice(2, -2)}</u>;
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}
