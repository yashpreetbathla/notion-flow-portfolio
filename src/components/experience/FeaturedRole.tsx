import { useEffect, useId, useMemo, useRef, useState } from "react";
import { CompanyLogo, hasLogo } from "@/components/CompanyLogo";
import { useReducedMotion } from "framer-motion";
import { Terminal } from "@/components/motion/Terminal";
import { Reveal } from "@/components/motion/Reveal";
import type { Experience as ExperienceItem } from "@/data/portfolioData";
import { parseHighlights, scriptFor } from "./scripts";

const ADVANCE_MS = 8000;

/** Thin lemon line that fills left→right over `duration` ms, restarting on mount. */
function ProgressLine({ duration }: { duration: number }) {
  const [go, setGo] = useState(false);

  useEffect(() => {
    // Two frames so the 0 → 1 change actually transitions.
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setGo(true));
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, []);

  return (
    <span aria-hidden className="mt-3 block h-px w-full bg-rule">
      <span
        className="block h-full origin-left bg-remote"
        style={{
          transform: `scaleX(${go ? 1 : 0})`,
          transition: go ? `transform ${duration}ms linear` : "none",
        }}
      />
    </span>
  );
}

export function FeaturedRole({ role }: { role: ExperienceItem }) {
  const intro = role.description[0];
  const items = useMemo(() => parseHighlights(role.description.slice(1)), [role.description]);
  const reduce = useReducedMotion();
  const baseId = useId();

  const [active, setActive] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  const [inView, setInView] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // Track whether ≥35% of the block is visible.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting && entry.intersectionRatio >= 0.35),
      { threshold: [0, 0.35, 0.6, 1] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const playing = autoplay && inView && !reduce && items.length > 1;

  // Advance every 8s while playing; the timer restarts whenever the active row changes.
  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => setActive((i) => (i + 1) % items.length), ADVANCE_MS);
    return () => window.clearTimeout(t);
  }, [playing, active, items.length]);

  const select = (i: number) => {
    setAutoplay(false);
    setActive(i);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, i: number) => {
    let next = -1;
    if (e.key === "ArrowDown") next = (i + 1) % items.length;
    else if (e.key === "ArrowUp") next = (i - 1 + items.length) % items.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = items.length - 1;
    if (next < 0) return;
    e.preventDefault();
    select(next);
    document.getElementById(`${baseId}-btn-${next}`)?.focus();
  };

  const current = items[active];

  return (
    <div
      ref={rootRef}
      className="grid gap-10 border-t border-rule pt-10 lg:grid-cols-[5fr_7fr]"
    >
      {/* Left: role + highlights */}
      <div className="min-w-0">
        <Reveal>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
            <h3 className="t-h3" id="role-clickhouse">
              {hasLogo(role.company) ? (
                <CompanyLogo company={role.company} size={30} className="text-bone" />
              ) : (
                role.company
              )}
            </h3>
            <span className="t-label">
              <span className="mr-2 inline-block size-1.5 translate-y-[-1px] bg-remote" aria-hidden />
              {role.duration.replace(" - ", " — ")}
            </span>
          </div>
          <p className="t-label mt-2">{role.position}</p>
          <p className="t-lede mt-6 text-dim">{intro}</p>
        </Reveal>

        <Reveal index={1} className="mt-8 border-b border-rule">
          <ul>
            {items.map((item, i) => {
              const isActive = i === active;
              const panelId = `${baseId}-panel-${i}`;
              const btnId = `${baseId}-btn-${i}`;
              return (
                <li key={item.label} className="relative border-t border-rule">
                  {isActive && (
                    <span aria-hidden className="absolute inset-y-0 -left-px w-[2px] bg-remote" />
                  )}
                  <button
                    id={btnId}
                    type="button"
                    aria-expanded={isActive}
                    aria-controls={panelId}
                    onClick={() => select(i)}
                    onKeyDown={(e) => onKeyDown(e, i)}
                    className="group flex w-full items-start gap-4 py-4 pl-4 pr-1 text-left"
                  >
                    <span
                      className={`t-label pt-1 tabular-nums transition-colors duration-200 ${
                        isActive ? "text-dim" : "text-faint"
                      }`}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-3">
                        <span
                          className={`t-h4 text-base transition-colors duration-200 sm:text-lg ${
                            isActive ? "text-bone" : "text-dim group-hover:text-bone"
                          }`}
                        >
                          {item.label}
                        </span>
                        {item.isNext && (
                          <span className="font-mono text-[0.75rem] text-remote">next →</span>
                        )}
                      </span>
                      {isActive && playing && <ProgressLine key={active} duration={ADVANCE_MS} />}
                    </span>
                  </button>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={btnId}
                    className="grid-rows-anim"
                    style={{ gridTemplateRows: isActive ? "1fr" : "0fr" }}
                  >
                    <div className="min-h-0 overflow-hidden">
                      <p
                        className={`t-small pb-5 pl-[3.25rem] pr-2 transition-opacity duration-300 ease-out ${
                          isActive ? "opacity-100" : "opacity-0"
                        } ${item.isNext ? "text-remote/80" : "text-dim"}`}
                      >
                        {item.body}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </Reveal>

        <Reveal index={2} className="mt-6 flex flex-wrap gap-2">
          {role.technologies.map((t) => (
            <span key={t} className="border border-rule px-2 py-0.5 font-mono text-[0.75rem] text-faint">
              {t}
            </span>
          ))}
        </Reveal>
      </div>

      {/* Right: terminal replay for the active highlight */}
      <Reveal index={1} className="min-w-0">
        <div className="lg:sticky lg:top-24">
          <div key={active} className="step-in">
            <Terminal
              path="~/clickhouse/managed-postgres"
              lines={scriptFor(current)}
              replayKey={active}
              className="w-full"
            />
          </div>
          <p className="t-label mt-3 flex items-center justify-between gap-4">
            <span>
              {String(active + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")} ·{" "}
              {current.label}
            </span>
            <span className="hidden sm:inline">
              {autoplay && !reduce ? "auto · click a row to pause" : "↑ ↓ to browse"}
            </span>
          </p>
        </div>
      </Reveal>
    </div>
  );
}
