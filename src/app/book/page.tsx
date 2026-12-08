import { Words } from "@/components/language";
import { BookCover } from "@/components/book-cover";

import { ButtonLink } from "@/components/ui";
import { offStream, valleyBook } from "@/content/gaming";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  path: "/book",
  title: valleyBook.title,
  description: valleyBook.description,
});

export default function BookPage() {
  return (
    <article className="shell stream-section book-page" aria-labelledby="book-title">
      <header className="book-hero" data-chronicle="">
        <div className="book-hero__copy">
          <p className="label"><Words>By</Words> {site.name}</p>
          <h1 id="book-title"><Words>{valleyBook.title}</Words></h1>
          <p className="page-intro"><Words>{valleyBook.description}</Words></p>
          <p className="book-hero__format"><Words>{valleyBook.format}</Words> <span aria-hidden="true">·</span> <Words>{valleyBook.languages}</Words></p>
          <div className="book-hero__actions">
            <ButtonLink href={offStream.shop} external><Words>Visit the bookshop</Words></ButtonLink>
            <ButtonLink href={offStream.book} external variant="outline"><Words>Official book website</Words></ButtonLink>
          </div>
        </div>
        <div className="book-hero__art book-cover-stage">
          <BookCover />
        </div>
      </header>
      <div className="home-section book-details">
        <details id="book-editions">
          <summary><Words>Editions</Words></summary>
          <div className="book-details__fold">
            <dl className="book-details__editions">
              <div><dt><Words>Format</Words></dt><dd><Words>{valleyBook.format}</Words></dd></div>
              <div><dt><Words>Languages</Words></dt><dd><Words>{valleyBook.languages}</Words></dd></div>
            </dl>
            <ButtonLink href={offStream.shop} external className="mt-3" variant="ghost"><Words>Browse the bookshop</Words></ButtonLink>
          </div>
        </details>
        <section aria-labelledby="book-author">
          <h2 id="book-author" className="section-title"><Words>About Pascal</Words></h2>
          <p className="page-intro"><Words>Pascal writes from Sofia, Bulgaria. He also publishes independent research and streams League of Legends and osu! as</Words> {site.brand}.</p>
          <ButtonLink href="/about" className="mt-4" variant="ghost"><Words>Meet the author</Words></ButtonLink>
        </section>
      </div>
    </article>
  );
}
