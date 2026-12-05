import type { Metadata } from "next";

import { SearchButton } from "@/components/search-button";
import { ButtonLink } from "@/components/ui";

// Next.js adds its own noindex to not-found responses, but the static 404 page
// also inherits the layout's "index, follow"; this keeps every tag on it noindex.
export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <section className="relative isolate overflow-hidden">
      <div className="shell grid min-h-[62vh] items-center py-16">
        <div>
          <h1 className="page-title">Page not found</h1>
          <p className="page-intro">Check the address or head back to the arena.</p>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <ButtonLink href="/">Back to the start</ButtonLink>
            <ButtonLink href="/replays" variant="outline">
              See the replays
            </ButtonLink>
            <SearchButton className="px-3 text-sm text-fg-muted underline decoration-line-strong underline-offset-4 hover:text-fg">
              Search the site
            </SearchButton>
          </div>
        </div>
      </div>
    </section>
  );
}
