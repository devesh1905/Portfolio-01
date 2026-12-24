import { personal, works } from "@/lib/portfolio";
import WaterName from "./WaterName";

export default function Header() {
  return (
    <section
      id="top"
      data-water="still"
      className="water relative flex min-h-[calc(100svh-3.5rem)] flex-col overflow-hidden px-4 pb-10 sm:px-8 sm:pb-12"
    >
      <div className="flex-[0.8] sm:flex-[1.15]" />
      <WaterName text={personal.name} />
      <div className="flex-1" />
      <div className="relative flex flex-wrap items-end justify-between gap-x-12 gap-y-7">
        <div className="max-w-[34rem]">
          <p className="text-2xl leading-snug text-ink sm:text-[1.75rem]">
            {personal.tagline} <span className="block">{works.length} things built so far.</span>
          </p>
          <p className="mt-3 text-lg text-muted">
            <a href="#wins" className="text-ink underline underline-offset-4">
              1st of 200 teams
            </a>{" "}
            at a national hackathon. Second-year IT student at Rajalakshmi Engineering College, open to internships and
            freelance work.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href={`mailto:${personal.email}`} className="button-solid">
            Email me
          </a>
          <a href={personal.resumeUrl} target="_blank" rel="noopener noreferrer" className="button-soft">
            Résumé (PDF)
          </a>
        </div>
      </div>
    </section>
  );
}
