import { signGlyphParts } from "@/features/astrology/glyph-paths";
import { SIGNS } from "@/lib/constants/astrology";

export function SignGlyph({ name, className }: { name: string; className?: string }) {
  const index = SIGNS.findIndex((sign) => sign.name === name || sign.slug === name);
  const parts = index >= 0 ? signGlyphParts(index) : [];
  if (parts.length === 0) return null;
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      {parts.map((part, index) =>
        part.type === "circle" ? (
          <circle
            key={index}
            cx={part.cx}
            cy={part.cy}
            r={part.r}
            fill={part.fill ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth={1.8}
          />
        ) : (
          <path
            key={index}
            d={part.d}
            fill={part.fill ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ),
      )}
    </svg>
  );
}
