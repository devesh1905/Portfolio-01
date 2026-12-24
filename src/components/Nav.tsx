"use client";

import { useEffect, useState } from "react";
import { personal } from "@/lib/portfolio";

const LINKS = [
  { id: "work", label: "Work" },
  { id: "wins", label: "Wins", wide: true },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

export default function Nav() {
  const [active, setActive] = useState<string>("");

  // Highlight the section that crosses the upper third of the viewport.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-30% 0px -65% 0px" }
    );
    for (const { id } of LINKS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-air">
      <nav
        aria-label="Main"
        className="flex h-14 items-center justify-between gap-2 px-4 sm:px-8"
      >
        <a href="#top" className="flex min-h-11 items-center whitespace-nowrap font-serif text-lg text-ink sm:text-xl">
          Deveshwar S
        </a>
        <ul className="-mr-1.5 flex items-center text-[0.95rem] max-[359px]:text-[0.82rem] sm:-mr-3 sm:text-base">
          {LINKS.map((link) => (
            <li key={link.id} className={link.wide ? "hidden min-[390px]:block" : undefined}>
              <a
                href={`#${link.id}`}
                aria-current={active === link.id ? "true" : undefined}
                className={`flex min-h-11 items-center px-1.5 transition-colors sm:px-3 ${
                  active === link.id ? "text-ink underline decoration-2 underline-offset-8" : "text-muted hover:text-ink"
                }`}
              >
                {link.label}
              </a>
            </li>
          ))}
          <li>
            <a
              href={personal.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-11 items-center px-1.5 text-ink sm:px-3"
            >
              Résumé
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
