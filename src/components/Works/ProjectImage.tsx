"use client";

import { useState } from "react";
import type { Project } from "@/lib/portfolio";

// Every cover in /projects/covers has a 3200px copy in covers/lg, so it stays sharp at full width.
const coverSet = (src?: string | null) =>
  src?.startsWith("/projects/covers/") ? `${src} 1600w, ${src.replace("covers/", "covers/lg/")} 3200w` : undefined;

// The project cover, or a typographic cover while an image is missing or fails to load.
export default function ProjectImage({
  project,
  className = "",
  sizes = "(min-width: 90rem) 86rem, 100vw",
}: {
  project: Project;
  className?: string;
  sizes?: string;
}) {
  const [failed, setFailed] = useState(!project.image);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={project.imageAlt ?? project.title}
        className={`flex aspect-[1.6] flex-col justify-end rounded-xl bg-raised p-5 ${className}`}
      >
        <span className="font-serif text-2xl text-ink">{project.title}</span>
        <span className="text-sm text-muted">{project.subtitle}</span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      srcSet={coverSet(project.image)}
      sizes={sizes}
      src={project.image}
      alt={project.imageAlt ?? project.title}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`aspect-[1.6] w-full object-cover rounded-xl ${className}`}
    />
  );
}
