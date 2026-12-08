import { Words } from "@/components/language";
import Image from "next/image";

import { site } from "@/content/site";
import { cn } from "@/lib/cn";

/*
 * The SNUPI_BG monogram and underscore on the shared 48-unit grid.
 */
export const MONOGRAM_INK = "M15 6H42L38 13H19L16 19H33L38 25L30 39H4L8 32H25L29 26H12L7 20Z";
export const MONOGRAM_BAR = "M31 39H44V44H28Z";

export function Monogram({ className, title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={cn("monogram", className)} role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <path fill="currentColor" fillRule="evenodd" d={MONOGRAM_INK} />
      <path className="monogram-bar" fill="var(--accent)" d={MONOGRAM_BAR} />
    </svg>
  );
}

export function SnupiLogo({ size, className }: { size: number; className?: string }) {
  return (
    <Image src="/art/crest.webp" alt="" width={size} height={size} unoptimized className={cn("shrink-0 object-contain", className)} />
  );
}

/** SNUPI_BG crest, handle, and the owner's name. */
export function Wordmark({ compact = false, narrow = false }: { compact?: boolean; narrow?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <SnupiLogo size={36} className="size-8 sm:size-9" />
      {/* narrow: on the smallest phones only the crest shows, so the header controls fit. */}
      <span className={narrow ? "hidden flex-col leading-none min-[380px]:flex" : "flex flex-col leading-none"}>
        <span className="font-sans text-[0.9375rem] font-semibold tracking-[0.16em] text-fg">
          SNUPI<span className="text-accent"><Words>_BG</Words></span>
        </span>
        {!compact && (
          <span className="mt-1 hidden font-mono text-[0.625rem] tracking-[0.14em] text-fg-subtle uppercase xs:block">{site.name}</span>
        )}
      </span>
    </span>
  );
}
