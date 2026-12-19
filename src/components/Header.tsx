import { ThemeToggle } from "./ThemeToggle";
import React, { useEffect, useId, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { motion, MotionConfig } from "framer-motion";
import { personalInfo } from "../data/portfolioData";

const HEADER_OFFSET = 64;

const navItems = [
  { label: "About", id: "about" },
  { label: "Experience", id: "experience" },
  { label: "Projects", id: "projects" },
  { label: "Talks", id: "achievements" },
  { label: "Contact", id: "contact" },
] as const;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Smooth-scroll to a section id, leaving room for the 64px sticky header. */
export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const top =
    id === "home"
      ? 0
      : el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
  window.scrollTo({ top, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  history.replaceState(null, "", id === "home" ? " " : `#${id}`);
}

/** Lemon chip + name. Shared with the footer. */
export const Wordmark: React.FC<{ className?: string }> = ({ className = "" }) => (
  <span className={`inline-flex items-center gap-2 ${className}`}>
    <span
      aria-hidden
      className="grid size-[18px] place-items-center bg-remote font-mono text-[11px] font-medium leading-none text-ground"
    >
      Y
    </span>
    <span className="text-[0.9375rem] font-medium tracking-[-0.02em] text-bone">
      yashpreet
    </span>
  </span>
);

export const Header: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const panelId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  // Keep the collapsed panel out of the tab order (React 18 types lack `inert`).
  useEffect(() => {
    panelRef.current?.toggleAttribute("inert", !open);
  }, [open]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 0);

      let current: string | null = null;
      for (const { id } of navItems) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top - HEADER_OFFSET - 80 <= 0) {
          current = id;
        }
      }
      // Pin the last section once the page bottom is reached.
      if (window.innerHeight + y >= document.documentElement.scrollHeight - 2) {
        current = navItems[navItems.length - 1].id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onResize = () => window.innerWidth >= 768 && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    scrollToSection(id);
  };

  const mailto = `mailto:${personalInfo.email}`;

  return (
    <MotionConfig reducedMotion="user">
      <header
        className={`sticky top-0 z-50 border-b bg-ground/75 backdrop-blur-xl backdrop-saturate-150 transition-colors duration-200 ease-out ${
          scrolled || open ? "border-rule" : "border-transparent"
        }`}
      >
        <div className="shell grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-4">
          {/* Left — wordmark */}
          <a
            href="#home"
            onClick={go("home")}
            aria-label="Yashpreet Bathla, back to top"
            className="press justify-self-start"
          >
            <Wordmark />
          </a>

          {/* Centre — section links */}
          <nav aria-label="Primary" className="hidden md:block">
            <ul className="flex items-center gap-6">
              {navItems.map(({ label, id }) => {
                const isActive = active === id;
                return (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      onClick={go(id)}
                      aria-current={isActive ? "location" : undefined}
                      className={`relative block py-1 t-caption transition-colors duration-150 ease-out sm:text-sm ${
                        isActive ? "text-bone" : "text-dim hover:text-bone"
                      }`}
                    >
                      {label}
                      {isActive && (
                        <motion.span
                          layoutId="header-underline"
                          aria-hidden
                          className="absolute inset-x-0 -bottom-px h-px bg-remote"
                          transition={{ type: "spring", stiffness: 520, damping: 42 }}
                        />
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Right — CTA + mobile toggle */}
          <div className="col-start-3 flex items-center justify-end gap-2">
            <ThemeToggle />
            <a
              href={mailto}
              className="btn-primary hidden h-9 px-4 text-[0.8125rem] sm:inline-flex"
            >
              Say hello
            </a>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls={panelId}
              aria-label={open ? "Close menu" : "Open menu"}
              className="press grid size-9 place-items-center border border-rule text-dim hover:border-faint hover:text-bone md:hidden"
            >
              {open ? (
                <X className="size-4" strokeWidth={1.5} />
              ) : (
                <Menu className="size-4" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>

        {/* Mobile panel — grid-template-rows 0fr → 1fr */}
        <div
          id={panelId}
          className={`grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none md:hidden ${
            open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          }`}
          ref={panelRef}
          aria-hidden={!open}
        >
          <div className="overflow-hidden">
            <nav aria-label="Mobile" className="shell border-t border-rule py-4">
              <ul className="flex flex-col">
                {navItems.map(({ label, id }) => (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      onClick={go(id)}
                      className={`flex h-11 items-center justify-between text-sm transition-colors duration-150 ${
                        active === id ? "text-bone" : "text-dim hover:text-bone"
                      }`}
                    >
                      {label}
                      {active === id && (
                        <span aria-hidden className="size-1.5 bg-remote" />
                      )}
                    </a>
                  </li>
                ))}
              </ul>
              <a
                href={mailto}
                className="btn-primary mt-3 h-10 w-full text-[0.8125rem] sm:hidden"
              >
                Say hello
              </a>
            </nav>
          </div>
        </div>
      </header>
    </MotionConfig>
  );
};
