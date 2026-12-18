import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export type TermLine = { kind: "cmd" | "out" | "ok" | "muted"; text: string };

export type TerminalProps = {
  /** Shown in the title bar, e.g. "~/work/clickhouse". */
  path: string;
  lines: TermLine[];
  className?: string;
  /** ms before typing starts once in view. Default 350. */
  startDelay?: number;
  /** Changing it restarts typing from scratch (e.g. when a parent switches tabs). */
  replayKey?: string | number;
  /** Reserve at least this many lines of body height. */
  minHeightLines?: number;
};

const CHAR_MS = 34;
const AFTER_CMD_MS = 320;
const OUT_MS = 130;
const BEFORE_CMD_MS = 260;

/** shown = lines fully visible; typed = chars of lines[shown] typed (cmd only). */
type Progress = { shown: number; typed: number };

const KIND_CLASS: Record<TermLine["kind"], string> = {
  cmd: "text-bone",
  out: "text-dim",
  ok: "text-remote/70",
  muted: "text-faint",
};

function Prompt() {
  return <span className="text-faint">$ </span>;
}

function Caret() {
  return <span className="caret" />;
}

function renderLine(line: TermLine, i: number, text: string, trailing?: ReactNode) {
  return (
    <div key={i} className="min-h-[1.5em] whitespace-pre-wrap break-words">
      {line.kind === "cmd" && <Prompt />}
      <span className={KIND_CLASS[line.kind]}>{text}</span>
      {trailing}
    </div>
  );
}

export function Terminal({
  path,
  lines,
  className,
  startDelay = 350,
  replayKey,
  minHeightLines,
}: TerminalProps): JSX.Element {
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const total = lines.length;
  const [progress, setProgress] = useState<Progress>({ shown: 0, typed: 0 });

  // Stable signature so parents can pass fresh array literals without restarting.
  const signature = useMemo(() => JSON.stringify(lines), [lines]);
  const linesRef = useRef(lines);
  linesRef.current = lines;

  // Start once in view.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || inView) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -22% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [inView]);

  // Typing timeline.
  useEffect(() => {
    const all = linesRef.current;
    if (reduce) {
      setProgress({ shown: all.length, typed: 0 });
      return;
    }
    setProgress({ shown: 0, typed: 0 });
    if (!inView) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    let shown = 0;
    let typed = 0;

    const tick = () => {
      if (shown >= all.length) return;
      const line = all[shown];
      let delay: number;

      if (line.kind === "cmd") {
        if (typed < line.text.length) {
          typed += 1;
          delay = CHAR_MS;
        } else {
          shown += 1;
          typed = 0;
          delay = AFTER_CMD_MS;
        }
      } else {
        shown += 1;
        const next = all[shown];
        delay = next && next.kind === "cmd" ? BEFORE_CMD_MS : OUT_MS;
      }

      setProgress({ shown, typed });
      if (shown < all.length) timer = setTimeout(tick, delay);
    };

    timer = setTimeout(tick, startDelay);
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [inView, reduce, replayKey, signature, startDelay]);

  const { shown, typed } = progress;
  const done = shown >= total;
  const active = !done ? lines[shown] : undefined;

  // Visible layer.
  const visible: ReactNode[] = [];
  for (let i = 0; i < Math.min(shown, total); i++) {
    const isLastVisible = i === shown - 1;
    // While waiting on output (not on a cmd prompt), park the caret at the end of the last line.
    const parkCaret = !done && isLastVisible && active?.kind !== "cmd";
    visible.push(renderLine(lines[i], i, lines[i].text, parkCaret ? <Caret /> : undefined));
  }
  if (active?.kind === "cmd") {
    visible.push(renderLine(active, shown, active.text.slice(0, typed), <Caret />));
  } else if (done) {
    visible.push(
      <div key="prompt" className="min-h-[1.5em] whitespace-pre-wrap">
        <Prompt />
        <Caret />
      </div>,
    );
  } else if (shown === 0) {
    // First line is output: keep a caret visible before anything appears.
    visible.push(
      <div key="idle" className="min-h-[1.5em]">
        <Caret />
      </div>,
    );
  }

  const ghostStyle = minHeightLines ? { minHeight: `${minHeightLines * 1.5}em` } : undefined;

  return (
    <div ref={rootRef} className={cn("term", className)}>
      <div className="term-bar">
        <span className="term-dot" />
        <span className="term-dot" />
        <span className="term-dot" />
        <span className="ml-2 truncate text-faint">{path}</span>
      </div>

      <div key={replayKey ?? "term"} className="step-in relative p-4 sm:p-5">
        {/* Ghost: full transcript reserves height so layout never jumps. */}
        <div className="invisible" aria-hidden style={ghostStyle}>
          {lines.map((l, i) => renderLine(l, i, l.text))}
          <div className="min-h-[1.5em] whitespace-pre-wrap">
            <Prompt />
            <Caret />
          </div>
        </div>

        <div className="absolute inset-0 p-4 sm:p-5" aria-hidden>
          {visible}
        </div>

        <div className="sr-only">
          {lines.map((l, i) => (
            <p key={i}>{l.kind === "cmd" ? `$ ${l.text}` : l.text}</p>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Terminal;
