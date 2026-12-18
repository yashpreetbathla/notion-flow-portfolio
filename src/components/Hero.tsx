import React, { useEffect, useRef, useState } from "react";
import { CompanyLogo } from "@/components/CompanyLogo";
import { ArrowDown, Check, Copy, Github, Linkedin, MapPin, Twitter } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { personalInfo } from "../data/portfolioData";
import { ViewIndicator } from "./ViewIndicator";
import { scrollToSection } from "./Header";
import { Reveal, EASE_OUT } from "@/components/motion/Reveal";
import { TileField } from "@/components/motion/TileField";

interface HeroProps {
  className?: string;
  showViews?: boolean;
}

const HEADLINE: string[][] = [
  ["I", "make", "databases"],
  ["feel", "effortless."],
];
const KEY_WORD = "effortless.";

const WORD_BASE_DELAY = 0.09; // lands right after the eyebrow line
const WORD_STAGGER = 0.06;
const GLYPHS = "▖▗▘▙▚▛▜▝▞▟░▒";
const SCRAMBLE_MS = 700;

const randomGlyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

/**
 * One-time decode: mono block glyphs settle into the real letters
 * left → right, then the word is plain Satoshi text.
 */
const ScrambleWord: React.FC<{ word: string; delay: number }> = ({ word, delay }) => {
  // Only letters scramble; trailing punctuation stays put.
  const match = word.match(/^(.*?)([^\p{L}]*)$/u);
  const letters = match?.[1] ?? word;
  const tail = match?.[2] ?? "";

  const [settled, setSettled] = useState(0);
  const [glyphs, setGlyphs] = useState(() => Array.from(letters, randomGlyph));
  const done = settled >= letters.length;

  useEffect(() => {
    let raf = 0;
    let start = 0;
    let lastRoll = 0;
    const tick = (now: number) => {
      if (!start) start = now;
      const t = Math.min(1, (now - start) / SCRAMBLE_MS);
      setSettled(Math.floor(t * letters.length));
      if (now - lastRoll > 45) {
        lastRoll = now;
        setGlyphs(Array.from(letters, randomGlyph));
      }
      if (t < 1) raf = requestAnimationFrame(tick);
      else setSettled(letters.length);
    };
    const timer = window.setTimeout(() => {
      raf = requestAnimationFrame(tick);
    }, delay * 1000);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [letters, delay]);

  if (done) return <>{word}</>;

  return (
    <span className="relative inline-block">
      {/* Final word holds the layout so nothing shifts while decoding. */}
      <span className="invisible">{word}</span>
      <span className="absolute left-0 top-0 whitespace-nowrap">
        {Array.from(letters).map((ch, i) =>
          i < settled ? (
            <span key={i}>{ch}</span>
          ) : (
            <span key={i} className="font-mono font-normal tracking-normal text-remote/80">
              {glyphs[i]}
            </span>
          ),
        )}
        {tail}
      </span>
    </span>
  );
};

const Headline: React.FC = () => {
  const reduce = useReducedMotion();
  const fullText = HEADLINE.map((line) => line.join(" ")).join(" ");

  let wordIndex = 0;

  return (
    <h1 className="t-hero">
      <span className="sr-only">{fullText}</span>
      <span aria-hidden className="block">
        {HEADLINE.map((line, li) => (
          <span key={li} className="block">
            {line.map((word, wi) => {
              const delay = WORD_BASE_DELAY + wordIndex++ * WORD_STAGGER;
              const isKey = word === KEY_WORD;
              const sep = wi < line.length - 1 ? " " : null;

              if (reduce) {
                return (
                  <span key={wi}>
                    {word}
                    {sep}
                  </span>
                );
              }

              return (
                <span key={wi}>
                  <motion.span
                    className="inline-block will-change-[filter,transform]"
                    initial={{ opacity: 0, filter: "blur(8px)", y: 14 }}
                    animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                    transition={{ duration: 0.64, ease: EASE_OUT, delay }}
                  >
                    {isKey ? <ScrambleWord word={word} delay={delay} /> : word}
                  </motion.span>
                  {sep}
                </span>
              );
            })}
          </span>
        ))}
      </span>
    </h1>
  );
};

/** `$ npx hire yashpreet` — click to copy the email address. */
const HireCommand: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    const email = personalInfo.email;
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = email;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy email address ${personalInfo.email}`}
      className="well press group w-full text-left hover:border-rule-strong"
    >
      <span aria-hidden className="text-remote/70">
        $
      </span>
      <span className="min-w-0 flex-1 truncate">
        npx hire yashpreet
        {!copied && (
          <span aria-hidden className="caret ml-1 hidden opacity-0 group-hover:opacity-100 sm:inline-block" />
        )}
      </span>
      <span
        aria-live="polite"
        className={`flex shrink-0 items-center gap-1.5 text-xs transition-colors duration-150 ${
          copied ? "text-remote" : "text-faint group-hover:text-dim"
        }`}
      >
        {copied ? (
          <>
            <Check aria-hidden className="size-3.5" strokeWidth={1.5} />
            copied
          </>
        ) : (
          <>
            <span className="hidden sm:inline">copy email</span>
            <Copy aria-hidden className="size-3.5" strokeWidth={1.5} />
          </>
        )}
      </span>
    </button>
  );
};

export const Hero: React.FC<HeroProps> = ({
  className = "",
  showViews = import.meta.env.VITE_FIREBASE_ENABLE_VIEW_COUNTER === "true",
}) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const primaryCtaRef = useRef<HTMLButtonElement>(null);

  const metaLink =
    "inline-flex items-center gap-1.5 transition-colors duration-150 hover:text-bone";

  return (
    <section
      id="home"
      className={`relative overflow-hidden border-b border-rule ${className}`}
    >
      <TileField variant="hero" clearRefs={[contentRef]} originRef={primaryCtaRef} />

      <div className="shell pointer-events-none relative z-10 flex justify-center pb-[24vh] pt-[11vh]">
        <div
          ref={contentRef}
          className="pointer-events-auto flex w-full max-w-[40rem] flex-col items-center text-center"
        >
          {/* (1) Status line */}
          <Reveal index={0} className="mb-6 flex items-center gap-2.5 t-caption text-faint">
            <span aria-hidden className="relative flex size-1.5">
              <span className="absolute inset-0 animate-ping bg-remote opacity-60 motion-reduce:hidden" />
              <span className="relative size-1.5 bg-remote" />
            </span>
            <span className="inline-flex items-center gap-[0.4em]">
              Currently building Managed Postgres at
              <a
                href="https://clickhouse.com/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex translate-y-[0.5px] text-bone transition-colors duration-150 hover:text-remote"
              >
                <CompanyLogo company="ClickHouse" size={13} />
              </a>
            </span>
          </Reveal>

          {/* (2) Headline */}
          <Headline />

          {/* (3) Lede */}
          <Reveal index={3} className="mt-6 max-w-[30rem]">
            <p className="t-lede text-dim">
              I&rsquo;m a senior software engineer at ClickHouse, shipping the console and
              API for Managed Postgres&nbsp;&mdash; from RBAC and multicloud to
              real-time Postgres&rarr;ClickHouse replication.
            </p>
          </Reveal>

          {/* (4) CTAs */}
          <Reveal index={4} className="mt-10 grid w-full max-w-[36rem] grid-cols-2 gap-4">
            <button
              ref={primaryCtaRef}
              type="button"
              onClick={() => scrollToSection("experience")}
              className="btn-primary w-full"
            >
              View my work
              <ArrowDown aria-hidden className="size-4" strokeWidth={1.5} />
            </button>
            <a
              href={personalInfo.github}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary w-full"
            >
              <Github aria-hidden className="size-4" strokeWidth={1.5} />
              GitHub
            </a>
          </Reveal>

          {/* (5) Command well */}
          <Reveal index={5} className="mt-4 w-full max-w-[36rem]">
            <HireCommand />
          </Reveal>

          {/* (6) Meta row */}
          <Reveal
            index={6}
            className="mt-8 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 t-caption text-faint"
          >
            <span className="inline-flex items-center gap-1.5">
              <MapPin aria-hidden className="size-3.5" strokeWidth={1.5} />
              {personalInfo.location}
            </span>
            {showViews && (
              <>
                <span aria-hidden>·</span>
                <ViewIndicator />
              </>
            )}
            <span aria-hidden>·</span>
            <a
              href={personalInfo.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className={metaLink}
            >
              <Linkedin aria-hidden className="size-3.5" strokeWidth={1.5} />
              LinkedIn
            </a>
            <span aria-hidden>·</span>
            <a
              href={personalInfo.twitter}
              target="_blank"
              rel="noopener noreferrer"
              className={metaLink}
            >
              <Twitter aria-hidden className="size-3.5" strokeWidth={1.5} />X
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
};
