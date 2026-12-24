import { projectByTitle, skillGroups } from "@/lib/portfolio";

// Each skill points at a project that uses it, so the list can be checked.
export default function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="scroll-mt-14 bg-shallow px-4 py-16 sm:px-8 sm:py-24">
      <h2 id="skills-title" className="font-serif text-5xl leading-none text-ink sm:text-7xl">
        What I build with
      </h2>
      <div className="mt-10 grid gap-12 sm:mt-14 sm:grid-cols-2 sm:gap-x-8 xl:grid-cols-4">
        {skillGroups.map((g) => (
          <div key={g.name}>
            <h3 className="text-lg text-ink">{g.name}</h3>
            <ul className="mt-3 flex flex-col">
              {g.items.map(({ name, project }) => {
                const p = project ? projectByTitle(project) : undefined;
                return (
                  <li key={name} className="flex min-h-11 flex-wrap items-center gap-x-3">
                    <span className="text-2xl text-ink">{name}</span>
                    {p && (
                      <a href={`#${p.id}`} className="inline-flex min-h-11 items-center text-base text-ink underline underline-offset-4">
                        {p.title}
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
