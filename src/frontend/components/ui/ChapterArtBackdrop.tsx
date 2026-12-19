import { getChapterArtwork } from "@/frontend/chapterArtwork";

interface ChapterArtBackdropProps {
  slug: string;
  className?: string;
}

/**
 * Dual-theme chapter artwork backdrop rendered via pure CSS media/theme toggle
 * so Dark (Carbon & Brass) and Light (Modern Treasury) switch instantaneously
 * with zero hydration mismatch or flash.
 */
export function ChapterArtBackdrop({ slug, className = "" }: ChapterArtBackdropProps) {
  const art = getChapterArtwork(slug);

  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <div
        className="mw-art-dark absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url("${art.dark}")` }}
      />
      <div
        className="mw-art-light absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url("${art.light}")` }}
      />
    </div>
  );
}
