import { Words } from "@/components/language";
import Image from "next/image";
import { valleyBook } from "@/content/gaming";

export function BookCover() {
  return (
    <details className="archive-volume">
      <summary aria-label="Switch between the leather binding study and the original published cover">
        <Image src="/art/binding-study.webp" alt="An imagined gilt leather binding for Pascal’s Relativity" width={1200} height={800} sizes="(min-width: 48rem) 44vw, 92vw" />
        <span className="volume-toggle"><span><Words>View original cover</Words></span><span><Words>View binding study</Words></span></span>
      </summary>
      <div className="archive-volume__original">
        <Image src={valleyBook.image} alt="Original cover of Pascal’s Relativity — The Valley of the Roses, by Pascal Stamatov" width={600} height={900} sizes="240px" />
      </div>
    </details>
  );
}
