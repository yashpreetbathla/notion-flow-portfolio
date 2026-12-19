import { useId, useState } from "react";
import { ArrowUpRight, Plus } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { achievements, type Achievement } from "@/data/portfolioData";
import { cn } from "@/lib/utils";

const yearOf = (a: Achievement) => a.year ?? a.event?.match(/\b(19|20)\d{2}\b/)?.[0];

const kindLine = (a: Achievement) => [a.type, yearOf(a)].filter(Boolean).join(" · ");

/** Drop a trailing year from the event name when it's already shown in the kind line. */
const eventName = (a: Achievement) => a.event?.replace(/\s+(19|20)\d{2}$/, "");

const linkLabel = (a: Achievement) =>
  a.link && /youtube\.com|youtu\.be|vimeo|gitnation\.com\/contents/.test(a.link) ? "Watch" : "Event";

function Row({
  item,
  open,
  onToggle,
  last,
  index,
}: {
  item: Achievement;
  open: boolean;
  onToggle: () => void;
  last: boolean;
  index: number;
}) {
  const uid = useId();
  const btnId = `${uid}-btn`;
  const panelId = `${uid}-panel`;

  return (
    <Reveal
      as="li"
      index={index}
      className={cn("relative border-t border-rule", last && "border-b")}
    >
      <span
        aria-hidden
        className={cn(
          "absolute inset-y-0 -left-px w-[2px] bg-remote transition-opacity duration-200 ease-out",
          open ? "opacity-100" : "opacity-0",
        )}
      />
      <h3>
        <button
          id={btnId}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="group flex w-full items-start gap-4 pb-9 pl-5 pr-1 pt-6 text-left sm:gap-6 sm:pb-10 sm:pl-6 sm:pt-7"
        >
          <span className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-baseline sm:gap-6">
            <span className="t-label w-28 shrink-0">{kindLine(item)}</span>
            <span className="flex min-w-0 flex-col gap-1">
              <span className="t-h4 text-bone">{item.title}</span>
              {item.event && <span className="t-small text-dim">{eventName(item)}</span>}
            </span>
          </span>
          <Plus
            size={18}
            aria-hidden
            className={cn(
              "mt-1 shrink-0 transition-[rotate,color] duration-200 ease-out",
              open ? "rotate-45 text-remote" : "text-faint group-hover:text-bone",
            )}
          />
        </button>
      </h3>
      <div
        id={panelId}
        role="region"
        aria-labelledby={btnId}
        aria-hidden={!open}
        className="grid-rows-anim -mt-3"
        style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
      >
        <div className="overflow-hidden">
          <div
            className={cn(
              "flex flex-col gap-4 pb-7 pl-5 pr-10 transition-opacity duration-300 ease-out sm:pl-[10rem]",
              open ? "opacity-100" : "opacity-0",
            )}
          >
            <p className="t-small max-w-[38rem] text-dim">{item.description}</p>
            {item.details && item.details !== item.description && (
              <p className="t-small max-w-[38rem] text-faint">{item.details}</p>
            )}
            {item.link && (
              <a
                href={item.link}
                target="_blank"
                rel="noreferrer"
                tabIndex={open ? undefined : -1}
                className="link t-small inline-flex w-fit items-center gap-1"
              >
                {linkLabel(item)}
                <ArrowUpRight size={14} aria-hidden className="text-faint" />
              </a>
            )}
          </div>
        </div>
      </div>
    </Reveal>
  );
}

export function Achievements() {
  const [openId, setOpenId] = useState<string | null>(achievements[0]?.id ?? null);

  return (
    <section id="achievements" className="section shell" aria-labelledby="achievements-title">
      <div className="grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <Reveal>
          <p className="t-label mb-4">talks · awards</p>
          <h2 id="achievements-title" className="t-h2 lg:sticky lg:top-28">
            Talks &amp; recognition.
          </h2>
        </Reveal>
        <ul>
          {achievements.map((a, i) => (
            <Row
              key={a.id}
              item={a}
              index={i}
              open={openId === a.id}
              last={i === achievements.length - 1}
              onToggle={() => setOpenId((cur) => (cur === a.id ? null : a.id))}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}
