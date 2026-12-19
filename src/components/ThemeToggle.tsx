import { useState } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "light" | "dark";

const current = (): Theme =>
  document.documentElement.dataset.theme === "light" ? "light" : "dark";

/** Dark by default; switching to light is remembered. */
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(current);

  const toggle = () => {
    const next: Theme = theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    setTheme(next);
    try {
      localStorage.setItem("theme", next);
    } catch {
      /* private mode */
    }
  };

  const Icon = theme === "light" ? Moon : Sun;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
      title={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
      className="press grid size-9 place-items-center border border-rule text-dim hover:border-faint hover:text-bone"
    >
      <Icon aria-hidden className="size-4" strokeWidth={1.5} />
    </button>
  );
}
