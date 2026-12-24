"use client";

import type { Project } from "@/lib/portfolio";
import ProjectImage from "./ProjectImage";

// Flat version of the gallery for phones, reduced motion and browsers without WebGL.
export default function WorksFallback({
  works,
  onOpen,
  openId,
}: {
  works: Project[];
  onOpen: (p: Project, origin: DOMRect | null) => void;
  openId: string | null;
}) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-3">
      {works.map((p, i) => (
        // Phones: every fifth cover runs full width, so the wall has a rhythm.
        <li key={p.id} className={i % 5 === 0 ? "col-span-2 sm:col-span-1" : ""}>
          <button
            type="button"
            onClick={(e) =>
              onOpen(p, e.currentTarget.querySelector("img, [role=img]")?.getBoundingClientRect() ?? null)
            }
            className="group flex w-full flex-col gap-2 rounded-2xl text-left"
          >
            {/* Hidden while it's open on the project page, so it can come back here. */}
            <span className={`block ${openId === p.id ? "invisible" : ""}`}>
              <ProjectImage project={p} className="block" />
            </span>
            <span className="px-1">
              <span className="block font-serif text-2xl leading-tight text-ink sm:text-3xl">{p.title}</span>
              <span className={`text-base text-muted ${i % 5 === 0 ? "block" : "hidden sm:block"}`}>{p.subtitle}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
