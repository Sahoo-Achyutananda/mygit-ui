import { Link } from "react-router-dom";
import { MarkIcon } from "../components/icons";

export function NotFound() {
  return (
    <div className="mx-auto mt-24 flex w-full max-w-sm flex-col items-center px-4 text-center">
      <MarkIcon className="mb-4 h-8 w-8 text-[var(--color-text-muted)]" />
      <h1 className="text-2xl font-semibold text-[var(--color-text)]">
        Page not found
      </h1>
      <p className="mt-2 text-sm text-[var(--color-text-muted)]">
        The page you're looking for doesn't exist.
      </p>
      <Link
        to="/"
        className="mt-6 rounded-md bg-[var(--color-accent)] px-4 py-1.5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)]"
      >
        Back to dashboard
      </Link>
    </div>
  );
}
