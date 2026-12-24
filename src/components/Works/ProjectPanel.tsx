"use client";

import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import dynamic from "next/dynamic";
import type { Project } from "@/lib/portfolio";
import { GithubIcon } from "@/components/icons";
import ProjectImage from "./ProjectImage";
import { Flood, canFlood } from "./flood";

const DEMOS: Record<string, React.ComponentType> = {
  etherwave: dynamic(() => import("@/components/demos/EtherWaveDemo")),
  audiolens: dynamic(() => import("@/components/demos/AudioLensDemo")),
};

// The page takes its project's own two colours; every token below is mixed from that pair.
const themeVars = ({ bg, ink }: Project["theme"]) => {
  const mix = (n: number) => `color-mix(in oklab, ${ink} ${n}%, ${bg})`;
  return {
    "--color-bg": bg,
    "--color-ink": ink,
    "--color-accent": ink,
    "--color-accent-ink": bg,
    "--color-muted": mix(92),
    "--color-subtle": mix(84),
    "--color-line": mix(34),
    "--color-panel": mix(9),
    "--color-raised": mix(16),
  } as React.CSSProperties;
};

// Single phone or side-panel screens stand next to each other instead of filling the page.
const phones = (p: Project) => p.gallery?.every((g) => g.width && g.width < 800);

const EASE = "cubic-bezier(0.7, 0, 0.15, 1)";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// A full-page project view in a native <dialog> (focus trap, Esc, inert page behind it).
// Opening floods the screen (see ./flood): water rises from the bottom, arriving first where the
// card sat (`origin`), and the page exists only below the waterline; closing drains it away.
// Without WebGL the open is a shared-element flight of the card image into the hero slot, and
// the close runs it backwards. Either way the parent hears about it via `onClosed`.
// The dialog itself stays put; the inner "sheet" scrolls and is what the flood clips, so the
// water canvas (which must live inside the dialog, in the top layer) is never clipped.
export default function ProjectPanel({
  project,
  origin,
  next,
  onNavigate,
  onRequestClose,
  closeRef,
  onClosed,
}: {
  project: Project | null;
  origin: DOMRect | null;
  next: Project | null;
  onNavigate: (p: Project) => void;
  // Close buttons and Esc ask the parent, which keeps the URL/history in step and then
  // calls the animated close through `closeRef`.
  onRequestClose: () => void;
  closeRef: { current: (() => void) | null };
  onClosed: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const flood = useRef<Flood | null>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const closing = useRef(false);

  const reveals = () => [...(dialog.current?.querySelectorAll<HTMLElement>("[data-reveal]") ?? [])];

  const heroRect = useCallback(() => hero.current?.querySelector("img")?.getBoundingClientRect() ?? null, []);
  const makeFlood = useCallback(
    (p: Project | null) => {
      if (!sheet.current || !canvas.current || !canFlood()) return null;
      flood.current?.destroy();
      flood.current = new Flood(canvas.current, sheet.current, { origin, image: p?.image ?? null, heroRect, tint: p?.theme.bg });
      return flood.current;
    },
    [origin, heroRect]
  );

  useEffect(() => () => flood.current?.destroy(), []);

  // Copy of the hero image positioned over `to`, transformed so it starts at `from`.
  const fly = useCallback((src: string, from: DOMRect, to: DOMRect, duration: number) => {
    const img = document.createElement("img");
    img.src = src;
    img.alt = "";
    Object.assign(img.style, {
      position: "fixed",
      left: `${to.left}px`,
      top: `${to.top}px`,
      width: `${to.width}px`,
      height: `${to.height}px`,
      objectFit: "cover",
      objectPosition: "top",
      borderRadius: "12px",
      transformOrigin: "0 0",
      zIndex: "10",
      pointerEvents: "none",
    });
    dialog.current!.appendChild(img);
    const start = `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${
      from.height / to.height
    })`;
    const animation = img.animate([{ transform: start }, { transform: "none" }], { duration, easing: EASE });
    return { img, animation };
  }, []);

  // Open: runs before paint so the details never flash in their final place.
  useLayoutEffect(() => {
    const el = dialog.current;
    if (!project || !el) return;
    // Moving to another project inside the open page: back to the top, details rise again.
    if (el.open) {
      if (sheet.current) sheet.current.scrollTop = 0;
      flood.current?.dropImage();
      if (reducedMotion()) return;
      [hero.current, ...reveals()].forEach((node, i) =>
        node?.animate(
          [
            { opacity: 0, transform: "translateY(28px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 600, delay: i * 60, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", fill: "backwards" }
        )
      );
      return;
    }
    closing.current = false;
    el.showModal();
    if (sheet.current) sheet.current.scrollTop = 0;
    if (reducedMotion()) return;

    // The flood reveals the page itself; the details just drift up as if buoyed.
    if (makeFlood(project)?.open()) {
      reveals().forEach((node, i) =>
        node.animate([{ transform: "translateY(36px)" }, { transform: "none" }], {
          duration: 1100,
          delay: 120 + i * 60,
          easing: "cubic-bezier(0.2, 0.7, 0.2, 1)",
          fill: "backwards",
        })
      );
      return;
    }

    backdrop.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: "ease-out" });
    reveals().forEach((node, i) =>
      node.animate(
        [
          { opacity: 0, transform: "translateY(28px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 600, delay: 320 + i * 70, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", fill: "backwards" }
      )
    );

    const target = hero.current?.getBoundingClientRect();
    if (origin && target && project.image && hero.current) {
      const heroEl = hero.current;
      heroEl.style.visibility = "hidden";
      const { img, animation } = fly(project.image, origin, target, 750);
      animation.onfinish = () => {
        heroEl.style.visibility = "";
        img.remove();
      };
    } else {
      hero.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 200, fill: "backwards" });
    }
  }, [project, origin, fly, makeFlood]);

  const close = useCallback(() => {
    const el = dialog.current;
    if (!el?.open || closing.current) return;
    closing.current = true;
    const finish = () => {
      el.close();
      // The fades below hold their last frame; left in place, the next page would open with
      // its background still at opacity 0 and the home page showing through.
      el.getAnimations({ subtree: true }).forEach((a) => a.cancel());
      closing.current = false;
      onClosed();
    };
    if (reducedMotion()) return finish();

    // Drain: the water clouds over and falls away, taking the page with it.
    // A flood still running (closed mid-open) drains from where it is; otherwise start fresh so
    // the refracted hero matches the project on screen.
    const f = flood.current?.running ? flood.current : makeFlood(project);
    if (f?.drain(finish)) return;

    reveals().forEach((node) =>
      node.animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(12px)" }], {
        duration: 180,
        fill: "forwards",
      })
    );
    const from = hero.current?.getBoundingClientRect();
    const visible = from && from.bottom > 0 && from.top < window.innerHeight;
    if (origin && from && visible && project?.image && hero.current) {
      hero.current.style.visibility = "hidden";
      // Back to the card: the copy is laid out at hero size (stays sharp) and the
      // origin-to-hero flight is played in reverse.
      const { animation } = fly(project.image, origin, from, 600);
      animation.effect?.updateTiming({ direction: "reverse" });
      backdrop.current?.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 450,
        delay: 150,
        easing: "ease-in",
        fill: "forwards",
      });
      animation.onfinish = () => {
        if (hero.current) hero.current.style.visibility = "";
        dialog.current?.querySelectorAll(":scope > img").forEach((n) => n.remove());
        finish();
      };
    } else {
      const fade = backdrop.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" });
      hero.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "forwards" });
      if (fade) fade.onfinish = finish;
      else finish();
    }
  }, [origin, project, fly, onClosed, makeFlood]);

  useEffect(() => {
    closeRef.current = close;
  }, [close, closeRef]);

  const Demo = project ? DEMOS[project.id] : undefined;

  return (
    <dialog
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        onRequestClose();
      }}
      aria-labelledby="project-title"
      style={project ? themeVars(project.theme) : undefined}
      className="m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-transparent p-0 text-ink backdrop:bg-transparent"
    >
      <div ref={sheet} className="fixed inset-0 overflow-y-auto">
        <div ref={backdrop} className="fixed inset-0 bg-bg" aria-hidden="true" />
        {project && (
          <article className="relative mx-auto max-w-[90rem] px-4 pt-5 sm:px-8">
            <div data-reveal className="flex items-center">
              <button type="button" onClick={onRequestClose} className="button-soft">
                <span aria-hidden="true">←</span> All work
              </button>
            </div>

            <header data-reveal className="mt-10 grid items-end gap-8 sm:mt-12 lg:grid-cols-[1fr_29rem] lg:gap-14">
              <div>
                <h2
                  id="project-title"
                  className="font-serif text-[clamp(3.4rem,10vw,10rem)] leading-[0.86] tracking-[-0.03em] text-ink"
                >
                  {project.title}
                </h2>
                <p className="mt-5 text-xl text-ink sm:text-3xl">{project.subtitle}</p>
                <p className="mt-2 text-xl text-ink">{project.badge}</p>
              </div>
              {/* What it is and where to see it, before any scrolling. */}
              <div className="flex flex-col gap-6">
                <p className="text-lg leading-relaxed text-ink">{project.description}</p>
                {(project.githubUrl || project.links) && (
                  <div className="flex flex-wrap gap-3">
                    {project.links?.map((l) => (
                      <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="button-solid">
                        {l.label} <span aria-hidden="true">↗</span>
                      </a>
                    ))}
                    {project.githubUrl && (
                      <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="button-soft">
                        <GithubIcon size={16} /> View code
                      </a>
                    )}
                  </div>
                )}
              </div>
            </header>

            <div ref={hero} className="mt-8 sm:mt-12">
              <ProjectImage project={project} />
            </div>

            <div className="mt-12 grid gap-12 sm:mt-20 lg:grid-cols-[1fr_20rem] lg:gap-20">
              <div className="flex min-w-0 flex-col gap-12">
                {project.stats && project.stats.length > 0 && (
                  <ul data-reveal className="flex flex-wrap gap-x-12 gap-y-4">
                    {project.stats.map((s) => (
                      <li key={s} className="font-serif text-4xl leading-none text-ink sm:text-5xl">
                        {s}
                      </li>
                    ))}
                  </ul>
                )}

                {project.features.length > 0 && (
                  <div data-reveal>
                    <h3 className="mb-4 text-lg font-medium text-ink">What it does</h3>
                    <ul className="flex max-w-[46rem] list-disc flex-col gap-3 pl-5 text-lg text-ink">
                      {project.features.map((f) => (
                        <li key={f} className="pl-1">
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {Demo && (
                  <div data-reveal>
                    <Demo />
                  </div>
                )}
              </div>

              <aside data-reveal className="flex flex-col gap-7">
                <dl className="flex flex-col gap-6 text-lg">
                  <div>
                    <dt className="text-base text-muted">Status</dt>
                    <dd className="text-ink">{project.status}</dd>
                  </div>
                  <div>
                    <dt className="text-base text-muted">Built with</dt>
                    <dd className="text-ink">{project.techStack.join(", ")}</dd>
                  </div>
                </dl>
                {project.credits && <p className="text-base text-muted">{project.credits}</p>}
              </aside>
            </div>

            {project.gallery && project.gallery.length > 0 && (
              <div
                data-reveal
                className={`mt-16 gap-12 sm:mt-24 ${
                  phones(project) ? "grid sm:grid-cols-3 sm:gap-8" : "flex flex-col sm:gap-20"
                }`}
              >
                {project.gallery.map((g) => (
                  <figure key={g.src} style={{ maxWidth: g.width }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={g.src}
                      alt={g.caption}
                      loading="lazy"
                      className={`w-full rounded-xl object-cover object-top ${phones(project) ? "" : "aspect-[1.6]"}`}
                    />
                    <figcaption className="mt-3 max-w-[46rem] text-lg text-ink">{g.caption}</figcaption>
                  </figure>
                ))}
              </div>
            )}

            {next && next.id !== project.id && (
              // The way on is already in the next project's colours.
              <button
                type="button"
                data-reveal
                onClick={() => onNavigate(next)}
                style={{ background: next.theme.bg, color: next.theme.ink }}
                className="group -mx-4 mt-24 grid w-[calc(100%+2rem)] items-center gap-8 px-4 py-12 text-left sm:-mx-8 sm:mt-32 sm:w-[calc(100%+4rem)] sm:grid-cols-[1fr_38%] sm:px-8 sm:py-16"
              >
                <span>
                  <span className="block text-lg">Next project</span>
                  <span className="mt-3 block font-serif text-[clamp(2.8rem,7vw,7rem)] leading-[0.9] tracking-[-0.03em]">
                    {next.title}
                  </span>
                  <span className="mt-4 block text-xl">{next.subtitle}</span>
                </span>
                <ProjectImage project={next} sizes="(min-width: 40rem) 38vw, 100vw" className="transition-transform duration-500 group-hover:-translate-y-1.5" />
              </button>
            )}
          </article>
        )}
      </div>
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="pointer-events-none invisible fixed inset-0 z-10 h-full w-full"
      />
    </dialog>
  );
}
