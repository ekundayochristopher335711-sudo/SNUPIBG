import Image from "next/image";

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
          <p className="label">By {site.name}</p>
          <h1 id="book-title">{valleyBook.title}</h1>
          <p className="page-intro">{valleyBook.description}</p>
          <p className="book-hero__format">{valleyBook.format} <span aria-hidden="true">·</span> {valleyBook.languages}</p>
          <div className="book-hero__actions">
            <ButtonLink href={offStream.shop} external>Visit the bookshop</ButtonLink>
            <ButtonLink href={offStream.book} external variant="outline">Author’s book page</ButtonLink>
          </div>
        </div>
        <div className="book-hero__art">
          <Image src={valleyBook.image} alt="Illustration of a crimson and gold rose around a dark astronomical centre" fill sizes="(min-width: 48rem) 75vw, 130vw" className="object-cover" />
        </div>
      </header>
      <div className="home-section book-details">
        <details id="book-editions">
          <summary>Editions</summary>
          <div className="book-details__fold">
            <dl className="book-details__editions">
              <div><dt>Format</dt><dd>{valleyBook.format}</dd></div>
              <div><dt>Languages</dt><dd>{valleyBook.languages}</dd></div>
            </dl>
            <ButtonLink href={offStream.shop} external className="mt-3" variant="ghost">Browse the bookshop</ButtonLink>
          </div>
        </details>
        <section aria-labelledby="book-author">
          <h2 id="book-author" className="section-title">About Pascal</h2>
          <p className="page-intro">Pascal writes from Sofia, Bulgaria. He also publishes independent research and streams League of Legends and osu! as {site.brand}.</p>
          <ButtonLink href="/about" className="mt-4" variant="ghost">Meet the author</ButtonLink>
        </section>
      </div>
    </article>
  );
}
