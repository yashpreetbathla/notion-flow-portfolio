import React from "react";
import { Github, Linkedin, Mail, Twitter, type LucideIcon } from "lucide-react";
import { personalInfo, projects } from "../data/portfolioData";
import { Wordmark, scrollToSection } from "./Header";
import { Reveal } from "@/components/motion/Reveal";

type FooterLink = { label: string; href: string; section?: string };

const socials: { Icon: LucideIcon; label: string; href: string }[] = [
  { Icon: Github, label: "GitHub", href: personalInfo.github },
  { Icon: Linkedin, label: "LinkedIn", href: personalInfo.linkedin },
  { Icon: Twitter, label: "X (Twitter)", href: personalInfo.twitter },
  { Icon: Mail, label: "Email", href: `mailto:${personalInfo.email}` },
];

const shortTitle = (title: string) => title.split(/\s[–-]\s/)[0];

const columns: { heading: string; links: FooterLink[] }[] = [
  {
    heading: "Navigate",
    links: [
      { label: "About", href: "#about", section: "about" },
      { label: "Experience", href: "#experience", section: "experience" },
      { label: "Projects", href: "#projects", section: "projects" },
      { label: "Talks", href: "#achievements", section: "achievements" },
      { label: "Contact", href: "#contact", section: "contact" },
    ],
  },
  {
    heading: "Elsewhere",
    links: [
      { label: "GitHub", href: personalInfo.github },
      { label: "LinkedIn", href: personalInfo.linkedin },
      { label: "X", href: personalInfo.twitter },
      { label: "Email", href: `mailto:${personalInfo.email}` },
    ],
  },
  {
    heading: "Projects",
    links: projects
      .filter((p) => p.featured && (p.liveUrl || p.githubUrl))
      .sort((a, b) => Number(!!b.liveUrl) - Number(!!a.liveUrl))
      .slice(0, 5)
      .map((p) => {
        const href = (p.liveUrl ?? p.githubUrl) as string;
        const label = href.includes("uisheet.com") ? "uisheet.com" : shortTitle(p.title);
        return { label, href };
      }),
  },
];

const isExternal = (href: string) => href.startsWith("http");

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-rule py-16">
      <div className="shell">
        {/* Top row */}
        <Reveal className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("home");
              }}
              aria-label="Back to top"
              className="press self-start sm:self-auto"
            >
              <Wordmark />
            </a>
            <p className="t-small text-faint">
              Building Managed Postgres at ClickHouse, from {personalInfo.location.split(",")[0]}.
            </p>
          </div>

          <ul className="flex gap-2">
            {socials.map(({ Icon, label, href }) => (
              <li key={label}>
                <a
                  href={href}
                  aria-label={label}
                  title={label}
                  target={isExternal(href) ? "_blank" : undefined}
                  rel={isExternal(href) ? "noopener noreferrer" : undefined}
                  className="press grid size-8 place-items-center border border-rule text-dim hover:border-faint hover:text-bone"
                >
                  <Icon aria-hidden className="size-4" strokeWidth={1.5} />
                </a>
              </li>
            ))}
          </ul>
        </Reveal>

        {/* Link columns */}
        <div className="mt-14 grid grid-cols-2 gap-10 sm:grid-cols-3">
          {columns.map(({ heading, links }, i) => (
            <Reveal key={heading} index={i + 1} as="div">
              <h2 className="text-[0.8125rem] font-medium tracking-normal text-bone">
                {heading}
              </h2>
              <ul className="mt-4 space-y-2.5">
                {links.map(({ label, href, section }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target={isExternal(href) ? "_blank" : undefined}
                      rel={isExternal(href) ? "noopener noreferrer" : undefined}
                      onClick={
                        section
                          ? (e) => {
                              e.preventDefault();
                              scrollToSection(section);
                            }
                          : undefined
                      }
                      className="t-small text-faint transition-colors duration-150 hover:text-bone"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-16 flex flex-col gap-3 border-t border-rule pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="t-caption text-faint">
            &copy; {new Date().getFullYear()} {personalInfo.name}
          </p>
          <p className="t-label">built with react · vite · canvas</p>
        </div>
      </div>
    </footer>
  );
};
