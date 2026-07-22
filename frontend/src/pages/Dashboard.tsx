import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { useAuth } from "../context/AuthContext";
import { api, getApiErrorMessage } from "../lib/api";
import type { Repo } from "../lib/types";

export function Dashboard() {
  const { username, logout } = useAuth();
  const [repos, setRepos] = useState<Repo[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<Repo[]>("/repos")
      .then((res) => setRepos(res.data))
      .catch((err) => setError(getApiErrorMessage(err)));
  }, []);

  return (
    <div className="mx-auto mt-16 w-full max-w-3xl px-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-[var(--color-text)]">
          Repositories
        </h1>
        <div className="flex items-center gap-3">
          <Link
            to="/new"
            className="rounded-md bg-[var(--color-accent)] px-3 py-1.5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)]"
          >
            New repository
          </Link>
          <button
            onClick={logout}
            className="rounded-md border border-[var(--color-border)] px-3 py-1.5 text-sm text-[var(--color-text)] hover:bg-[var(--color-accent-bg)]"
          >
            Log out
          </button>
        </div>
      </div>

      {error && <p className="mt-4 text-sm text-[var(--color-danger)]">{error}</p>}

      {repos && repos.length === 0 && (
        <p className="mt-6 text-sm text-[var(--color-text-muted)]">
          No repositories yet. Create your first one.
        </p>
      )}

      <ul className="mt-6 flex flex-col gap-3">
        {repos?.map((repo) => (
          <li key={repo.id}>
            <Link
              to={`/${username}/${repo.name}`}
              className="block rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 hover:border-[var(--color-accent)]"
            >
              <div className="flex items-center justify-between">
                <span className="font-medium text-[var(--color-text)]">
                  {repo.name}
                </span>
                <span className="text-xs text-[var(--color-text-muted)]">
                  created{" "}
                  {formatDistanceToNow(new Date(repo.createdAt), {
                    addSuffix: true,
                  })}
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
