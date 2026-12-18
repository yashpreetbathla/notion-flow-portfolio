import clickhouse from "@/assets/logos/clickhouse.svg?raw";
import tessell from "@/assets/logos/tessell.svg?raw";
import yugabyte from "@/assets/logos/yugabyte.svg?raw";
import microsoft from "@/assets/logos/microsoft.svg?raw";
import amazon from "@/assets/logos/amazon.svg?raw";
import sharechat from "@/assets/logos/sharechat.svg?raw";
import { cn } from "@/lib/utils";

/**
 * Monochrome company wordmarks. Each SVG was normalised to paint with
 * `currentColor`, so a logo takes the text colour of wherever it sits.
 * The markup is bundled local data (sanitised at import time), not user input.
 */
const LOGOS: Record<string, { svg: string; aspect: number; boost?: number }> = {
  clickhouse: { svg: clickhouse, aspect: 124.3 / 20.4, boost: 1.12 },
  tessell: { svg: tessell, aspect: 95 / 20 },
  yugabyte: { svg: yugabyte, aspect: 166 / 22 },
  microsoft: { svg: microsoft, aspect: 337.6 / 72 },
  amazon: { svg: amazon, aspect: 603 / 182 },
  // big icon + light wordmark reads small, so nudge it up
  sharechat: { svg: sharechat, aspect: 158.77646 / 42.83604, boost: 1.18 },
};

const key = (company: string) => company.toLowerCase().replace(/[^a-z]/g, "");

export const hasLogo = (company: string) => key(company) in LOGOS;

type Props = {
  company: string;
  /**
   * Optical size in px. Wordmarks have very different proportions, so the
   * rendered height is scaled to give every logo roughly the same visual area.
   */
  size?: number;
  className?: string;
};

export function CompanyLogo({ company, size = 22, className }: Props) {
  const logo = LOGOS[key(company)];
  if (!logo) return null;

  // Equal-area normalisation around a 3.5:1 reference wordmark.
  const height = Math.round(size * (logo.boost ?? 1) * Math.sqrt(3.5 / logo.aspect) * 10) / 10;

  return (
    <span
      role="img"
      aria-label={company}
      className={cn("inline-block shrink-0 [&>svg]:h-full [&>svg]:w-auto", className)}
      style={{ height, width: height * logo.aspect }}
      dangerouslySetInnerHTML={{ __html: logo.svg }}
    />
  );
}
