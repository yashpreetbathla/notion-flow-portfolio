import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";

export interface CellLink {
  label: string;
  href: string;
}

export interface CellProject {
  key: string;
  title: string;
  description: string;
  technologies: string[];
  links: CellLink[];
  live?: boolean;
}

/** Mono tag line — max 4 techs joined with " · ". */
export function TagLine({ techs }: { techs: string[] }) {
  return <p className="t-label">{techs.slice(0, 4).join(" · ")}</p>;
}

export function LiveBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 border border-rule px-1.5 py-0.5 font-mono text-[0.6875rem] leading-none text-remote">
      <span aria-hidden className="size-1.5 bg-remote" />
      live
    </span>
  );
}

export function LinkRow({ links }: { links: CellLink[] }) {
  if (!links.length) return null;
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 t-small">
      {links.map((l) => (
        <li key={l.href}>
          <a
            href={l.href}
            target="_blank"
            rel="noreferrer"
            className="link inline-flex items-center gap-1"
          >
            {l.label}
            <ArrowUpRight size={14} aria-hidden className="text-faint" />
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Text stack used inside every project cell. */
export function CellText({ project, clamp = "line-clamp-4" }: { project: CellProject; clamp?: string }) {
  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <TagLine techs={project.technologies} />
        {project.live && <LiveBadge />}
      </div>
      <h3 className="t-h3 underline decoration-transparent decoration-1 underline-offset-[6px] transition-[text-decoration-color] duration-200 ease-out group-hover:decoration-remote">
        {project.title}
      </h3>
      <p className={cn("t-small text-dim", clamp)}>{project.description}</p>
      <div className="mt-auto pt-2">
        <LinkRow links={project.links} />
      </div>
    </div>
  );
}

/** Bento cell shell: padding, hover wash, reveal stagger. */
export function Cell({
  index,
  className,
  children,
  label,
}: {
  index: number;
  className?: string;
  children: ReactNode;
  label?: string;
}) {
  return (
    <Reveal
      as="article"
      index={index}
      aria-label={label}
      className={cn("group relative overflow-hidden p-8 sm:p-10", className)}
    >
      {/* hover wash sits over the ground so the hairline colour never bleeds through */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-panel/60 opacity-0 transition-opacity duration-200 ease-out group-hover:opacity-100"
      />
      <div className="relative h-full">{children}</div>
    </Reveal>
  );
}
