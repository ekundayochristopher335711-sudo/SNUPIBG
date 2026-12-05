import { InkRidgesDemo } from "@/components/ui/ink-ridges-demo";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  path: "/lab/ink-ridges",
  title: "Ink Ridges",
  description: "Paint a new ink landscape with layered mountain ridges, drifting mist, and passing birds.",
});

export default function InkRidgesPage() {
  return <InkRidgesDemo />;
}
