import { skills } from "@/data/portfolioData";
import { Reveal } from "@/components/motion/Reveal";

/** Tools are secondary to the work above, so they get a quiet, comma-separated list. */
export const Toolbox = () => (
  <section id="toolbox" className="section shell" aria-labelledby="toolbox-title">
    <Reveal>
      <p id="toolbox-title" className="t-label mb-6">
        tools &amp; technologies
      </p>
    </Reveal>
    <Reveal index={1}>
      <dl className="grid gap-x-10 gap-y-4 sm:grid-cols-[11rem_1fr]">
        {skills.map((g) => (
          <div key={g.category} className="contents">
            <dt className="t-small text-faint">{g.category}</dt>
            <dd className="t-small text-bone">{g.items.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </Reveal>
  </section>
);
