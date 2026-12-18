import { useEffect, useRef, useState, type ReactNode } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";
import { achievements, experiences, personalInfo, skills } from "@/data/portfolioData";
import { EASE_OUT, Reveal } from "@/components/motion/Reveal";

/* ------------------------------------------------------------------ */

/** Wrap selected phrases of a paragraph in bone. */
function highlight(text: string, phrases: string[]): ReactNode[] {
  const present = phrases.filter((p) => text.includes(p));
  if (!present.length) return [text];
  const escaped = present.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const re = new RegExp(`(${escaped.join("|")})`, "g");
  return text.split(re).map((part, i) =>
    present.includes(part) ? (
      <span key={i} className="text-bone">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

const BIO_HIGHLIGHTS = [
  "blazing-fast",
  "beautiful",
  "scalable user interfaces",
  "React, TypeScript",
  "scalable design systems",
  "meaningful product decisions",
];

/* ------------------------------------------------------------------ */

type CountUpProps = {
  from?: number;
  to: number;
  format?: (n: number) => string;
};

/** Counts from `from` to `to` over 1.2s once in view. Reduced motion shows the final value. */
function CountUp({ from = 0, to, format = (n) => Math.round(n).toLocaleString("en-US") }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const [value, setValue] = useState(reduce ? to : from);

  useEffect(() => {
    if (reduce) {
      setValue(to);
      return;
    }
    if (!inView) return;
    const controls = animate(from, to, {
      duration: 1.2,
      ease: EASE_OUT as unknown as [number, number, number, number],
      onUpdate: setValue,
    });
    return () => controls.stop();
  }, [inView, reduce, from, to]);

  return (
    <span ref={ref} className="tabular-nums">
      <span aria-hidden>{format(value)}</span>
      <span className="sr-only">{format(to)}</span>
    </span>
  );
}

/* ------------------------------------------------------------------ */

const FIRST_YEAR = 2020;
const years = Math.max(1, new Date().getFullYear() - FIRST_YEAR);
const talks = achievements.filter((a) => a.type === "talk").length;

const STATS: { node: ReactNode; label: string }[] = [
  { node: <><CountUp to={years} />+</>, label: "years shipping product" },
  { node: <CountUp to={experiences.length} />, label: "companies" },
  { node: <CountUp to={talks} />, label: "conference talks" },
  {
    node: (
      <>
        <span className="text-faint">$40k → </span>$<CountUp from={40000} to={1} />
      </>
    ),
    label: "monthly demo infra, rebuilt",
  },
];

/* ------------------------------------------------------------------ */

export const About = () => {
  const now = experiences[0];

  return (
    <section id="about" className="section shell" aria-labelledby="about-title">
      <div className="grid gap-y-6 lg:grid-cols-3 lg:gap-x-10">
        <Reveal>
          <p className="t-label mb-4">00 — about</p>
          <h2 id="about-title" className="section-title !mb-0">
            Engineer who sweats the details.
          </h2>
        </Reveal>

        <Reveal index={1} className="space-y-5 lg:col-span-2 lg:pt-8">
          <p className="t-lede max-w-[40rem] text-dim">{highlight(personalInfo.bio, BIO_HIGHLIGHTS)}</p>
          {now && (
            <p className="t-lede max-w-[40rem] text-dim">
              Currently a <span className="text-bone">{now.position.split("·")[0].trim()}</span> at{" "}
              <span className="text-bone">{now.company}</span>, building{" "}
              {now.position.split("·")[1]?.trim() ?? "product"} — from {personalInfo.location}.
            </p>
          )}
        </Reveal>
      </div>

      {/* Stats strip */}
      <div className="hairline mt-14 grid-cols-2 lg:grid-cols-4">
        {STATS.map((s, i) => (
          <Reveal key={s.label} index={i} className="p-6 sm:p-8">
            <div className="t-h2 font-light text-bone">{s.node}</div>
            <p className="t-label mt-3">{s.label}</p>
          </Reveal>
        ))}
      </div>

      {/* Skills */}
      <div className="hairline mt-10 sm:grid-cols-2 lg:grid-cols-4">
        {skills.map((group, i) => (
          <Reveal key={group.category} index={i} className="group p-8">
            <h3 className="t-label mb-5 font-normal text-faint">{group.category.toLowerCase()}</h3>
            <ul className="space-y-2.5">
              {group.items.map((item, j) => (
                <li key={item} className="flex items-center gap-3 text-sm text-bone">
                  <span
                    aria-hidden
                    className="size-1 shrink-0 bg-rule-strong transition-colors duration-200 ease-out group-hover:bg-remote"
                    style={{ transitionDelay: `${j * 30}ms` }}
                  />
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </section>
  );
};
