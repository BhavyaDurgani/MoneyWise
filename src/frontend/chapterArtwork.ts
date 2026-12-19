export interface ChapterArtPair {
  dark: string;
  light: string;
  alt: string;
}

export const CHAPTER_ARTWORK: Record<string, ChapterArtPair> = {
  "the-monthly-salary": {
    dark: "/images/chapters/ch01-dark.jpg",
    light: "/images/chapters/ch01-light.jpg",
    alt: "Minimalist wealth passbook, matte card, and pen on a desk",
  },
  "the-unexpected-emergency": {
    dark: "/images/chapters/ch02-dark.jpg",
    light: "/images/chapters/ch02-light.jpg",
    alt: "Architectural stone and glass facade representing resilience",
  },
  "the-seasonal-worker": {
    dark: "/images/chapters/ch03-dark.jpg",
    light: "/images/chapters/ch03-light.jpg",
    alt: "Balanced sculptural discs representing fluctuating seasonal income",
  },
  "buy-now-or-save-later": {
    dark: "/images/chapters/ch04-dark.jpg",
    light: "/images/chapters/ch04-light.jpg",
    alt: "Calm geometric composition representing compounding versus borrowing",
  },
};

export function getChapterArtwork(slug: string): ChapterArtPair {
  return (
    CHAPTER_ARTWORK[slug] ?? {
      dark: "/images/chapters/ch01-dark.jpg",
      light: "/images/chapters/ch01-light.jpg",
      alt: "MoneyWise chapter scene",
    }
  );
}
