import { ExperimentCard } from "@/components/lab";
import { ButtonLink } from "@/components/ui";
import { gamesLab } from "@/content/lab";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  path: "/lab",
  title: "Lab",
  description: "Try interactive simulations and play DEBUG.EXE in the SNUPI_BG Lab.",
});

export default function LabPage() {
  return (
    <section className="shell stream-section" aria-labelledby="lab-title">
      <h1 id="lab-title" className="page-title">Lab</h1>
      <p className="page-intro">Play DEBUG.EXE, explore the simulations, or paint an ink landscape.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <ButtonLink href="/play">Play DEBUG.EXE</ButtonLink>
        <ButtonLink href="/lab/ink-ridges" variant="outline">Try Ink Ridges</ButtonLink>
      </div>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {gamesLab.map((experiment) => <ExperimentCard key={experiment.slug} experiment={experiment} />)}
      </div>
    </section>
  );
}
