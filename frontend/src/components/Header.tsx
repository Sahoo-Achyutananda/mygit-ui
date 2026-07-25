import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { SunIcon, MoonIcon, MarkIcon, PlusIcon } from "./icons";
import { Avatar } from "./Avatar";

export function Header() {
  const { username, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-10 border-b border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3">
        <Link
          to="/"
          className="flex items-center gap-2 text-[var(--color-text)] hover:text-[var(--color-accent)]"
        >
          <MarkIcon />
          <span className="text-lg font-semibold">mygit</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link
            to="/new"
            className="flex items-center gap-1.5 rounded-md border border-[var(--color-border)] px-3 py-1.5 text-sm font-medium text-[var(--color-text)] hover:bg-[var(--color-accent-bg)] hover:text-[var(--color-accent)]"
          >
            <PlusIcon />
            New
          </Link>
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-md border border-[var(--color-border)] p-1.5 text-[var(--color-text-muted)] hover:text-[var(--color-accent)]"
          >
            {theme === "dark" ? <SunIcon /> : <MoonIcon />}
          </button>
          <div className="flex items-center gap-2 border-l border-[var(--color-border)] pl-3">
            <Avatar name={username ?? "?"} size="md" />
            <span className="text-sm text-[var(--color-text)]">{username}</span>
            <button
              onClick={logout}
              className="rounded-md border border-[var(--color-border)] px-3 py-1.5 text-sm text-[var(--color-text)] hover:bg-[var(--color-accent-bg)]"
            >
              Log out
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
