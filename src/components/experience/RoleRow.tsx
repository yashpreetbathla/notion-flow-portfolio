import { useEffect, useId, useRef, useState } from "react";
import { Plus } from "lucide-react";
import type { Experience as ExperienceItem } from "@/data/portfolioData";
import { CompanyLogo, hasLogo } from "@/components/CompanyLogo";

/** Fired by the logo strip: open a role row and bring it into view. */
export const OPEN_ROLE_EVENT = "portfolio:open-role";

export function RoleRow({ role }: { role: ExperienceItem }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const panelId = `${id}-panel`;
  const btnId = `${id}-btn`;
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOpen = (e: Event) => {
      if ((e as CustomEvent<string>).detail !== role.company) return;
      setOpen(true);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const top = (rowRef.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 96;
      window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
      document.getElementById(btnId)?.focus({ preventScroll: true });
    };
    window.addEventListener(OPEN_ROLE_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_ROLE_EVENT, onOpen);
  }, [role.company, btnId]);

  return (
    <div ref={rowRef} className="border-t border-rule transition-colors duration-200 hover:bg-panel/40">
      <button
        id={btnId}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className="group grid w-full grid-cols-[1fr_auto] items-start gap-x-6 gap-y-2 py-6 text-left md:grid-cols-[12rem_1fr_auto]"
      >
        <span className="t-label col-span-2 pt-1 tabular-nums md:col-span-1">
          {role.duration.replace(" - ", " — ")}
        </span>
        <span className="min-w-0">
          {hasLogo(role.company) ? (
            <span className="flex h-7 items-center text-dim transition-colors duration-200 group-hover:text-bone">
              <CompanyLogo company={role.company} size={22} />
            </span>
          ) : (
            <span className="t-h4 block">{role.company}</span>
          )}
          <span className="t-small mt-1 block text-dim">{role.position}</span>
        </span>
        <span
          aria-hidden
          className={`flex size-8 items-center justify-center border border-rule transition-[rotate,color,border-color] duration-200 ease-out group-hover:border-rule-strong ${
            open ? "text-remote" : "text-faint group-hover:text-bone"
          }`}
          style={{ rotate: open ? "45deg" : "0deg" }}
        >
          <Plus size={15} strokeWidth={1.5} />
        </span>
        <span className="sr-only">{open ? "Hide details" : "Show details"}</span>
      </button>

      <div
        id={panelId}
        role="region"
        aria-labelledby={btnId}
        className="grid-rows-anim"
        style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
      >
        <div className="min-h-0 overflow-hidden">
          <div
            className={`pb-8 transition-opacity duration-300 ease-out md:ml-[calc(12rem+1.5rem)] md:pr-14 ${
              open ? "opacity-100" : "opacity-0"
            }`}
          >
            <ul className="space-y-3">
              {role.description.map((d) => (
                <li key={d} className="t-small flex gap-3 text-dim">
                  <span aria-hidden className="mt-[0.55em] size-1 shrink-0 bg-faint" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap gap-2">
              {role.technologies.map((t) => (
                <span
                  key={t}
                  className="border border-rule px-2 py-0.5 font-mono text-[0.75rem] text-faint"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
