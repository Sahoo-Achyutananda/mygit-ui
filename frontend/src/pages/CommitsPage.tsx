import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { getApiErrorMessage } from "../lib/api";
import { getCommits, type Commit } from "../lib/commits";
import { Loading } from "../components/Loading";
import { ErrorState } from "../components/ErrorState";

export function CommitsPage() {
  const { owner, repo } = useParams();
  const [commits, setCommits] = useState<Commit[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!owner || !repo) return;
    getCommits(owner, repo)
      .then(setCommits)
      .catch((err) => setError(getApiErrorMessage(err)));
  }, [owner, repo]);

  return (
    <div className="mx-auto mt-16 w-full max-w-3xl px-4">
      <nav className="mb-4 flex items-center gap-1 text-sm text-[var(--color-text-muted)]">
        <Link
          to={`/${owner}/${repo}`}
          className="font-medium hover:text-[var(--color-accent)] hover:underline"
        >
          {repo}
        </Link>
        <span>/</span>
        <span>commits</span>
      </nav>

      {!commits && !error && <Loading />}
      {error && <ErrorState message={error} />}

      {commits && commits.length === 0 && (
        <p className="text-sm text-[var(--color-text-muted)]">
          No commits yet.
        </p>
      )}

      <ul className="flex flex-col gap-2">
        {commits?.map((commit) => (
          <li
            key={commit.hash}
            className="flex items-center justify-between gap-4 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3"
          >
            <div className="min-w-0">
              <p className="truncate text-sm text-[var(--color-text)]">
                {commit.message}
              </p>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                {commit.authorName} &middot;{" "}
                {formatDistanceToNow(commit.date, { addSuffix: true })}
              </p>
            </div>
            <span className="shrink-0 rounded bg-[var(--color-accent-bg)] px-2 py-1 font-mono text-xs text-[var(--color-accent)]">
              {commit.shortHash}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
