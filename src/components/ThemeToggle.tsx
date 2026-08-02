import { Moon, Sun, CircleDot } from "lucide-react";
import { useThemeStore, type ThemeMode } from "../store/useThemeStore";

const OPTIONS: { mode: ThemeMode; label: string; icon: typeof Moon }[] = [
  { mode: "dark", label: "Dark mode", icon: Moon },
  { mode: "light", label: "Light mode", icon: Sun },
  { mode: "contrast", label: "High-contrast mode", icon: CircleDot },
];

export function ThemeToggle() {
  const theme = useThemeStore((s) => s.theme);
  const setTheme = useThemeStore((s) => s.setTheme);

  return (
    <div
      role="radiogroup"
      aria-label="Interface theme"
      className="flex items-center gap-0.5 p-0.5 rounded-lg border border-[var(--color-hairline)] bg-black/[0.03]"
    >
      {OPTIONS.map(({ mode, label, icon: Icon }) => {
        const active = theme === mode;
        return (
          <button
            key={mode}
            role="radio"
            aria-checked={active}
            aria-label={label}
            title={label}
            onClick={() => setTheme(mode)}
            className={`relative flex items-center justify-center w-7 h-7 rounded-md transition-colors ${
              active
                ? "bg-[var(--color-signal)] text-black"
                : "text-[var(--color-ink-faint)] hover:text-[var(--color-ink-dim)] hover:bg-white/5"
            }`}
          >
            <Icon size={13} strokeWidth={2.25} />
          </button>
        );
      })}
    </div>
  );
}
