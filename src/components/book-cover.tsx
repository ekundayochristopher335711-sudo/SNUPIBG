import Image from "next/image";

import { valleyBook } from "@/content/gaming";

export function BookCover() {
  return (
    <Image
      src={valleyBook.image}
      width={600}
      height={900}
      sizes="(max-width: 767px) 184px, (max-width: 1200px) 24vw, 288px"
      alt="Cover of Pascal’s Relativity — The Valley of the Roses by Pascal Stamatov"
    />
  );
}
