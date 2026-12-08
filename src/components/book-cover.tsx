import Image from "next/image";
import { valleyBook } from "@/content/gaming";

export function BookCover() {
  return (
    <details className="bound-volume">
      <summary aria-label="Inspect the book binding and title page">
        <span className="bound-volume__board">
          <Image src={valleyBook.image} width={600} height={900} sizes="(max-width: 767px) 184px, (max-width: 1200px) 24vw, 288px" alt="Cover of Pascal’s Relativity — The Valley of the Roses by Pascal Stamatov" />
          <i className="bound-volume__clasp" aria-hidden="true" />
        </span>
        <span className="binding-caption"><span>Open binding</span><span>Close binding</span></span>
      </summary>
      <div className="bound-volume__imprint"><span>Pascal’s Relativity</span><strong>The Valley of the Roses</strong><em>A cosmic-horror autobiography</em><small>Pascal Stamatov</small></div>
    </details>
  );
}
