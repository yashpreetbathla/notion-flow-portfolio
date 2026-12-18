import { experiences } from "@/data/portfolioData";
import { Reveal } from "@/components/motion/Reveal";
import { FeaturedRole } from "@/components/experience/FeaturedRole";
import { RoleRow, OPEN_ROLE_EVENT } from "@/components/experience/RoleRow";
import { CompanyLogo } from "@/components/CompanyLogo";

/** Hairline strip of every company wordmark; click one to jump to that role. */
function LogoStrip({ companies }: { companies: string[] }) {
  const go = (company: string, isCurrent: boolean) => {
    if (isCurrent) {
      const el = document.getElementById("role-clickhouse");
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY - 96;
        window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
      }
      return;
    }
    window.dispatchEvent(new CustomEvent(OPEN_ROLE_EVENT, { detail: company }));
  };

  return (
    <ul className="hairline mb-16 grid-cols-2 sm:mb-20 sm:grid-cols-3 lg:grid-cols-6">
      {companies.map((company, i) => {
        const isCurrent = i === 0;
        return (
          <Reveal as="li" key={company} index={i}>
            <button
              type="button"
              onClick={() => go(company, isCurrent)}
              className={`press group relative flex h-24 w-full items-center justify-center transition-colors duration-200 hover:bg-panel/60 sm:h-28 ${
                isCurrent ? "text-remote" : "text-faint hover:text-bone"
              }`}
            >
              <span className="sr-only">Jump to {company}</span>
              <span className="transition-transform duration-300 ease-out group-hover:-translate-y-0.5">
                <CompanyLogo company={company} size={22} />
              </span>
              {isCurrent && (
                <span className="t-label absolute left-3 top-3 flex items-center gap-1.5 !text-[0.625rem] text-remote/70">
                  <span className="size-1.5 animate-pulse bg-remote" aria-hidden />
                  now
                </span>
              )}
            </button>
          </Reveal>
        );
      })}
    </ul>
  );
}

export const Experience = () => {
  const [current, ...previous] = experiences;

  return (
    <section id="experience" className="section shell" aria-labelledby="experience-title">
      <Reveal>
        <p className="t-label mb-4">01 — work</p>
        <h2 id="experience-title" className="section-title !mb-4">
          Where I've shipped.
        </h2>
        <p className="t-lede mb-12 max-w-[36rem] text-dim sm:mb-14">
          From internships to infrastructure teams. Right now: making Postgres feel effortless at
          ClickHouse.
        </p>
      </Reveal>

      <LogoStrip companies={experiences.map((e) => e.company)} />

      {current && <FeaturedRole role={current} />}

      {previous.length > 0 && (
        <div className="mt-20 sm:mt-24">
          <Reveal>
            <p className="t-label mb-6">previously</p>
          </Reveal>
          <div className="border-b border-rule">
            {previous.map((role, i) => (
              <Reveal key={role.id} index={i}>
                <RoleRow role={role} />
              </Reveal>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
