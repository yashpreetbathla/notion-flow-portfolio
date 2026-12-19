import { ArrowUpRight } from "lucide-react";
import { IsoScene } from "@/components/motion/IsoScene";
import { Reveal } from "@/components/motion/Reveal";
import { projects, personalInfo, type Project } from "@/data/portfolioData";
import { Cell, CellText, type CellProject } from "@/components/projects/ProjectCell";

type Variant = "sheet" | "bridge" | "ink" | "judge" | "heap";

const find = (re: RegExp, exclude?: RegExp): Project | undefined =>
  projects.find((p) => re.test(p.title) && !(exclude && exclude.test(p.title)));

/** Strip the " – subtitle" / " - subtitle" suffix from a title. */
const shortTitle = (t: string) => t.split(/\s[–-]\s/)[0].trim();

function single(p: Project | undefined): CellProject | null {
  if (!p) return null;
  const links = [
    p.liveUrl && { label: /npmjs/.test(p.liveUrl) ? "Install from npm" : "Try it live", href: p.liveUrl },
    p.githubUrl && { label: "View source", href: p.githubUrl },
  ].filter(Boolean) as CellProject["links"];
  return {
    key: p.id,
    title: shortTitle(p.title),
    description: p.description,
    technologies: p.technologies,
    links,
    live: Boolean(p.liveUrl && !/npmjs/.test(p.liveUrl)),
  };
}

const pgxray = single(find(/pg x-ray/i));
const uiSheet = single(find(/ui sheet/i));
const bridge = single(find(/mcp|accessibility/i));
const ink = single(find(/inklayer/i));
const cypress = single(find(/cypress/i));
const ghUser = personalInfo.github.replace(/\/+$/, "").split("/").pop() ?? "";

function Scene({ variant, className }: { variant: Variant; className?: string }) {
  return (
    <div aria-hidden className={className}>
      <IsoScene variant={variant} className="h-full w-full" />
    </div>
  );
}

/** Narrow cell: scene on top bleeding to the cell edges, text below. */
function NarrowCell({ project, variant, index }: { project: CellProject | null; variant: Variant; index: number }) {
  if (!project) return null;
  return (
    <Cell index={index} label={project.title}>
      <div className="flex h-full flex-col">
        <Scene
          variant={variant}
          className="-mx-8 -mt-8 mb-8 h-48 border-b border-rule sm:-mx-10 sm:-mt-10 sm:mb-10"
        />
        <div className="flex-1">
          <CellText project={project} clamp="line-clamp-4" />
        </div>
      </div>
    </Cell>
  );
}

/** Wide cell: text left, scene right bleeding to the top/right/bottom edges. */
function WideCell({
  project,
  variant,
  index,
  sceneFirst = false,
  full = false,
}: {
  project: CellProject | null;
  variant: Variant;
  index: number;
  sceneFirst?: boolean;
  /** span all three columns (the featured project) */
  full?: boolean;
}) {
  if (!project) return null;
  return (
    <Cell
      index={index}
      label={project.title}
      className={full ? "lg:col-span-3 lg:min-h-[28rem]" : "lg:col-span-2 lg:min-h-[26rem]"}
    >
      <div className="grid h-full gap-8 lg:grid-cols-[5fr_7fr] lg:gap-10">
        <div className={sceneFirst ? "lg:order-2" : undefined}>
          <CellText project={project} clamp="line-clamp-5" />
        </div>
        <Scene
          variant={variant}
          className={
            "-mx-8 -mb-8 h-60 border-t border-rule sm:-mx-10 sm:-mb-10 sm:h-72 lg:my-[-2.5rem] lg:h-auto lg:border-t-0 " +
            (sceneFirst
              ? "lg:order-1 lg:ml-[-2.5rem] lg:mr-0 lg:border-r"
              : "lg:ml-0 lg:mr-[-2.5rem] lg:border-l")
          }
        />
      </div>
    </Cell>
  );
}

const repoListing = [
  ["pg-xray", "TypeScript"],
  ["frontend-interview-prep", "TypeScript"],
  ["mcp-accessibility-bridge", "TypeScript"],
  ["InkLayer", "JavaScript"],
  ["cypress-mcp", "TypeScript"],
] as const;

function GithubCell({ index }: { index: number }) {
  return (
    <Cell index={index} label="More on GitHub" className="lg:col-span-3">
      <a
        href={personalInfo.github}
        target="_blank"
        rel="noreferrer"
        className="grid h-full gap-8 lg:grid-cols-[1fr_2fr] lg:items-center"
      >
        <div className="flex flex-col gap-4">
          <p className="t-label">open source</p>
          <span className="t-h3 inline-flex items-center gap-2 underline decoration-transparent decoration-1 underline-offset-[6px] transition-[text-decoration-color] duration-200 ease-out group-hover:decoration-remote group-focus-within:decoration-remote">
            More on GitHub
            <ArrowUpRight size={18} aria-hidden className="text-faint" />
          </span>
          <p className="t-small text-dim">
            Side projects, experiments and tooling — the full list lives on GitHub.
          </p>
        </div>
        <div className="term overflow-hidden">
          <div className="term-bar">
            <span className="term-dot" />
            <span className="term-dot" />
            <span className="term-dot" />
            <span className="ml-2 text-faint">~/{ghUser}</span>
          </div>
          <div className="space-y-1 p-4">
            <p className="text-bone">
              <span className="text-remote/70">$</span> gh repo list {ghUser}
            </p>
            {repoListing.map(([name, lang]) => (
              <p key={name} className="flex justify-between gap-3 text-faint">
                <span className="truncate text-dim">{ghUser}/{name}</span>
                <span className="shrink-0">{lang}</span>
              </p>
            ))}
            <p className="text-faint">
              … <span className="caret" aria-hidden />
            </p>
          </div>
        </div>
      </a>
    </Cell>
  );
}

export function Projects() {
  return (
    <section id="projects" className="section shell" aria-labelledby="projects-title">
      <Reveal>
        <p className="t-label mb-4">02 — projects</p>
        <h2 id="projects-title" className="section-title">
          Things I built on the side.
        </h2>
      </Reveal>

      <div className="hairline lg:grid-cols-3">
        <WideCell project={pgxray} variant="heap" index={0} full />
        <WideCell project={uiSheet} variant="sheet" index={1} />
        <NarrowCell project={bridge} variant="bridge" index={2} />
        <NarrowCell project={ink} variant="ink" index={3} />
        <WideCell project={cypress} variant="judge" index={4} sceneFirst />
        <GithubCell index={5} />
      </div>
    </section>
  );
}
