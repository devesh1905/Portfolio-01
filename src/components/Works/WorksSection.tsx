"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { groups, works, type Project } from "@/lib/portfolio";
import GroupList from "./GroupList";
import WorksFallback from "./WorksFallback";
import ProjectPanel from "./ProjectPanel";

const WorksGallery3D = dynamic(() => import("./WorksGallery3D"), { ssr: false });

function canUse3D() {
  if (!window.matchMedia("(min-width: 900px) and (hover: hover)").matches) return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

const fromHash = () => works.find((p) => `#${p.id}` === window.location.hash) ?? null;

// History entries for the project page. `landed` marks a page opened straight from a link,
// where going back would leave the site, so closing just clears the hash instead.
type PanelState = { project: string; landed?: boolean };
const panelState = () => window.history.state as PanelState | null;
const clearHash = () => window.history.replaceState(null, "", window.location.pathname + window.location.search);

export default function WorksSection() {
  // Server render and first paint use the flat list; large screens upgrade to 3D after mount.
  const [use3D, setUse3D] = useState(false);
  const [open, setOpen] = useState<{ project: Project; origin: DOMRect | null } | null>(null);
  const [groupId, setGroupId] = useState<string | null>(groups[0].id);
  const group = groups.find((g) => g.id === groupId) ?? groups[0];
  const gallery = useRef<HTMLDivElement>(null);
  const closePanel = useRef<(() => void) | null>(null);

  // Flat layout: opening one group closes another, possibly above it. Keep the tapped row still.
  const anchor = useRef<{ row: HTMLElement; top: number } | null>(null);
  const toggleGroup = (id: string, row: HTMLElement) => {
    anchor.current = { row, top: row.getBoundingClientRect().top };
    setGroupId((g) => (g === id ? null : id));
  };
  useLayoutEffect(() => {
    const a = anchor.current;
    anchor.current = null;
    if (a) window.scrollBy({ top: a.row.getBoundingClientRect().top - a.top, behavior: "instant" });
  }, [groupId]);

  // 3D layout: choosing a group takes you down to its gallery.
  const goToGroup = (id: string) => {
    setGroupId(id);
    const el = gallery.current;
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 56, behavior: "smooth" });
  };

  // Each project page has its own URL (#blackonyx), so it can be shared and Back closes it.
  const onOpen = (project: Project, origin: DOMRect | null) => {
    setOpen({ project, origin });
    window.history.pushState({ project: project.id } satisfies PanelState, "", `#${project.id}`);
  };
  const onNavigate = (project: Project) => {
    setOpen({ project, origin: null });
    window.history.replaceState({ ...panelState(), project: project.id }, "", `#${project.id}`);
  };
  const onRequestClose = useCallback(() => {
    const state = panelState();
    if (state?.project && !state.landed) window.history.back(); // popstate runs the close
    else {
      clearHash();
      closePanel.current?.();
    }
  }, []);

  useEffect(() => {
    const update = () => setUse3D(canUse3D());
    update();
    // Re-check when the window crosses the width breakpoint or motion settings change.
    const queries = ["(prefers-reduced-motion: reduce)", "(min-width: 900px) and (hover: hover)"].map((q) =>
      window.matchMedia(q)
    );
    queries.forEach((mq) => mq.addEventListener("change", update));
    return () => queries.forEach((mq) => mq.removeEventListener("change", update));
  }, []);

  useEffect(() => {
    // A shared link straight to a project opens its page once the app has mounted.
    const openFromLink = () => {
      const landed = fromHash();
      if (!landed) return;
      window.history.replaceState({ project: landed.id, landed: true } satisfies PanelState, "", `#${landed.id}`);
      setOpen({ project: landed, origin: null });
    };
    openFromLink();
    const onPop = () => {
      const p = fromHash();
      if (p) setOpen((o) => (o?.project.id === p.id ? o : { project: p, origin: null }));
      else closePanel.current?.();
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  return (
    <section id="work" aria-labelledby="work-title" className="scroll-mt-14 pt-20 sm:pt-32">
      <div className="px-4 sm:px-8">
        <h2 id="work-title" className="font-serif text-6xl leading-none text-ink sm:text-8xl">
          Work
        </h2>
        <p className="mt-4 max-w-2xl text-xl text-muted">
          {`${works.length} projects in ${groups.length - 1} groups. Choose one to see what’s inside.`}
        </p>
      </div>

      {use3D ? (
        <>
          <GroupList groups={groups} selected={group.id} onSelect={goToGroup} />
          <div ref={gallery} className="mt-16">
            <WorksGallery3D group={group} onGroup={setGroupId} onOpen={onOpen} openId={open?.project.id ?? null} />
          </div>
        </>
      ) : (
        <GroupList
          groups={groups}
          selected={groupId}
          onSelect={toggleGroup}
          body={(g) => <WorksFallback works={g.works} onOpen={onOpen} openId={open?.project.id ?? null} />}
        />
      )}

      <ProjectPanel
        project={open?.project ?? null}
        origin={open?.origin ?? null}
        next={open ? works[(works.indexOf(open.project) + 1) % works.length] : null}
        onNavigate={onNavigate}
        onRequestClose={onRequestClose}
        closeRef={closePanel}
        onClosed={() => setOpen(null)}
      />
    </section>
  );
}
