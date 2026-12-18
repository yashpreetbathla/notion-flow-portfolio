import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { TileField } from "@/components/motion/TileField";
import { personalInfo } from "@/data/portfolioData";

function CopyEmail() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(personalInfo.email);
    } catch {
      return;
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="well max-w-[36rem]">
      <span aria-hidden className="text-remote/70">
        $
      </span>
      <span className="min-w-0 flex-1 truncate">{personalInfo.email}</span>
      <button
        type="button"
        onClick={copy}
        className="press -mr-2 inline-flex h-8 shrink-0 items-center gap-1.5 px-2 text-faint hover:text-bone"
        aria-label={copied ? "Email address copied" : "Copy email address"}
      >
        {copied ? (
          <Check size={14} aria-hidden className="text-remote" />
        ) : (
          <Copy size={14} aria-hidden />
        )}
        <span aria-hidden>{copied ? "copied" : "copy"}</span>
      </button>
      <span className="sr-only" aria-live="polite">
        {copied ? "Email address copied to clipboard" : ""}
      </span>
    </div>
  );
}

const extLinks = [
  { label: "GitHub", href: personalInfo.github },
  { label: "X", href: personalInfo.twitter },
];

export function Contact() {
  const contentRef = useRef<HTMLDivElement>(null);

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="relative mt-24 overflow-hidden border-t border-rule sm:mt-28"
    >
      <TileField variant="right" clearRefs={[contentRef]} className="hidden lg:block" />

      <div className="shell relative py-28">
        <div ref={contentRef} className="max-w-[40rem] lg:max-w-[min(40rem,50%)]">
          <Reveal>
            <p className="t-label mb-6">03 — contact</p>
          </Reveal>
          <Reveal index={1}>
            <h2 id="contact-title" className="t-hero">
              Let&rsquo;s build something
              <br />
              <span className="text-dim">that feels effortless.</span>
            </h2>
          </Reveal>
          <Reveal index={2}>
            <p className="t-lede mt-6 max-w-[30rem] text-dim">
              Open to interesting frontend problems, collaborations, and talks. My inbox is the
              fastest way to reach me — I usually reply within a day or two.
            </p>
          </Reveal>

          <Reveal index={3} className="mt-10 grid max-w-[36rem] grid-cols-1 gap-3 sm:grid-cols-2">
            <a href={`mailto:${personalInfo.email}`} className="btn-primary">
              Email me
            </a>
            <a
              href={personalInfo.linkedin}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary"
            >
              LinkedIn
              <ArrowUpRight size={14} aria-hidden />
            </a>
          </Reveal>

          <Reveal index={4} className="mt-3">
            <CopyEmail />
          </Reveal>

          <Reveal index={5}>
            <ul className="t-caption mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 text-faint">
              {extLinks.map((l) => (
                <li key={l.label} className="flex items-center gap-3">
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noreferrer"
                    className="press inline-flex items-center gap-1 hover:text-bone"
                  >
                    {l.label}
                    <ArrowUpRight size={12} aria-hidden />
                  </a>
                  <span aria-hidden>·</span>
                </li>
              ))}
              <li>{personalInfo.location}</li>
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
