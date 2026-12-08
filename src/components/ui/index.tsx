import { Words } from "@/components/language";
import Link from "next/link";

import { cn } from "@/lib/cn";

type ButtonProps = {
  href: string;
  children: React.ReactNode;
  variant?: "solid" | "outline" | "ghost";
  external?: boolean;
  /** Leans toward the pointer on devices with a fine pointer. */
  magnetic?: boolean;
  className?: string;
};

export function ButtonLink({ href, children, variant = "solid", external, magnetic = false, className }: ButtonProps) {
  const classes = cn("site-button", `site-button--${variant}`, className);
  const arrow = (
    <span aria-hidden="true">
      {external ? "↗" : "→"}
    </span>
  );

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes} data-magnetic={magnetic ? "" : undefined}>
        {children}
        <span className="sr-only"> <Words>(opens in a new tab)</Words></span>
        {arrow}
      </a>
    );
  }
  return (
    <Link href={href} className={classes} data-magnetic={magnetic ? "" : undefined}>
      {children}
      {arrow}
    </Link>
  );
}

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output is safe here once "<" is escaped.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
