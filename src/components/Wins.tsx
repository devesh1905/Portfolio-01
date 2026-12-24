import { achievements, projectByTitle } from "@/lib/portfolio";

// The best result at full size, then the others as rows that open their project.
export default function Wins() {
  const [first, ...rest] = achievements;
  const project = projectByTitle(first.project);
  return (
    <section id="wins" aria-labelledby="wins-title" className="scroll-mt-14 px-4 py-24 sm:px-8 sm:py-40">
      <a href={project ? `#${project.id}` : "#work"} className="group grid items-end gap-8 lg:grid-cols-[1fr_30rem] lg:gap-14">
        <div>
          <h2 id="wins-title" className="font-serif text-[clamp(4.2rem,13.5vw,13rem)] leading-[0.84] tracking-[-0.035em] text-ink">
            1st of 200 teams
          </h2>
          <p className="mt-7 max-w-[36rem] text-xl text-muted sm:text-2xl">
            {first.title}, a national-level hackathon, in {first.date}. {first.project} let none of 310 attack runs through.
          </p>
        </div>
        {project?.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src="/projects/blackonyx-3.webp"
            alt="Black Onyx results table: every attack succeeds undefended, none get through its rules"
            loading="lazy"
            className="aspect-[1.6] w-full rounded-xl object-cover object-top transition-transform duration-500 group-hover:-translate-y-1.5"
          />
        )}
      </a>
      <ul className="mt-20 grid gap-x-8 gap-y-3 sm:mt-28 sm:grid-cols-2">
        {rest.map((a) => {
          const p = projectByTitle(a.project);
          return (
            <li key={a.id}>
              <a
                href={p ? `#${p.id}` : "#work"}
                className="group flex min-h-28 items-center gap-5 rounded-xl bg-panel p-4 transition-colors hover:bg-raised sm:gap-6"
              >
                {p?.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image} alt="" loading="lazy" className="aspect-[1.6] w-28 shrink-0 rounded-lg object-cover sm:w-40" />
                )}
                <span className="min-w-0">
                  <span className="block font-serif text-3xl leading-none text-ink sm:text-4xl">{a.badge}</span>
                  <span className="mt-2 block text-base text-muted">
                    {a.title}, {a.date}, with {a.project}
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
