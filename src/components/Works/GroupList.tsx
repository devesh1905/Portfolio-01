import type { ReactNode } from "react";
import type { Group } from "@/lib/portfolio";

// The way into the work: one row per group, its name at full size with the number of projects
// beside it. Water in the group's own colour rises to fill the row you point at or have chosen.
export default function GroupList({
  groups,
  selected,
  onSelect,
  body,
}: {
  groups: Group[];
  selected: string | null;
  onSelect: (id: string, row: HTMLElement) => void;
  // Phones and the flat layout open the projects right under their row.
  body?: (group: Group) => ReactNode;
}) {
  return (
    <ul className="mt-10 sm:mt-14">
      {groups.map((g) => {
        const on = g.id === selected;
        return (
          <li key={g.id}>
            <h3>
              <button
                type="button"
                onClick={(e) => onSelect(g.id, e.currentTarget)}
                data-on={on || undefined}
                aria-label={`${g.name}, ${g.works.length} projects`}
                {...(body ? { "aria-expanded": on, "aria-controls": `group-${g.id}` } : { "aria-pressed": on })}
                style={{ "--row-bg": g.theme.bg, "--row-ink": g.theme.ink } as React.CSSProperties}
                className="group-row flex w-full items-center justify-between gap-4 px-4 py-5 text-left sm:px-8 sm:py-6"
              >
                <span className="group-water" aria-hidden="true">
                  <svg viewBox="0 0 1200 30" preserveAspectRatio="none">
                    <path d="M0 15Q50 0 100 15T200 15T300 15T400 15T500 15T600 15T700 15T800 15T900 15T1000 15T1100 15T1200 15V31H0Z" />
                  </svg>
                </span>
                <span className="relative min-w-0">
                  <span className="flex items-start gap-[0.12em] font-serif text-[clamp(2.5rem,6.4vw,6.5rem)] leading-[0.92] tracking-[-0.03em]">
                    {g.name}
                    <span className="mt-[0.06em] text-[0.56em] leading-none tracking-normal">{g.works.length}</span>
                  </span>
                  <span className="mt-2 block text-base sm:text-lg">{g.about}</span>
                </span>
                <span className="group-covers" aria-hidden="true">
                  {g.works.slice(0, 4).map((p, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={p.id} src={p.image} alt="" loading="lazy" style={{ "--i": i } as React.CSSProperties} />
                  ))}
                </span>
              </button>
            </h3>
            {body && (
              <div id={`group-${g.id}`} hidden={!on}>
                {on && body(g)}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
