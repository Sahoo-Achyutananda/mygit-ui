import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { useAuth } from "../context/AuthContext";
import { api, getApiErrorMessage } from "../lib/api";
import { getCommits } from "../lib/commits";
import { Loading } from "../components/Loading";
import { ErrorState } from "../components/ErrorState";
import { RepoIcon, PlusIcon, SearchIcon, ClockIcon } from "../components/icons";
import type { Repo } from "../lib/types";

export function Dashboard() {
  const { username } = useAuth();
  const [repos, setRepos] = useState<Repo[] | null>(null);
  const [lastCommitAt, setLastCommitAt] = useState<Record<string, Date>>({});
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    api
      .get<Repo[]>("/repos")
      .then((res) => setRepos(res.data))
      .catch((err) => setError(getApiErrorMessage(err)));
  }, []);

  useEffect(() => {
    if (!repos || !username) return;
    repos.forEach((repo) => {
      getCommits(username, repo.name)
        .then((commits) => {
          if (commits.length === 0) return;
          setLastCommitAt((prev) => ({ ...prev, [repo.name]: commits[0]!.date }));
        })
        .catch(() => {
          // best-effort — repo card just falls back to createdAt
        });
    });
  }, [repos, username]);

  const filtered = useMemo(() => {
    if (!repos) return repos;
    const q = query.trim().toLowerCase();
    if (!q) return repos;
    return repos.filter((repo) => repo.name.toLowerCase().includes(q));
  }, [repos, query]);

  return (
    <div className="mx-auto mt-8 w-full max-w-4xl px-4">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold text-[var(--color-text)]">
          Repositories
        </h1>
        <Link
          to="/new"
          className="flex items-center gap-1.5 rounded-md bg-[var(--color-accent)] px-3 py-1.5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)]"
        >
          <PlusIcon />
          New repository
        </Link>
      </div>

      {repos && repos.length > 0 && (
        <div className="relative mt-4">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]">
            <SearchIcon />
          </span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find a repository..."
            className="w-full max-w-sm rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] py-1.5 pl-9 pr-3 text-sm text-[var(--color-text)] focus:border-[var(--color-accent)] focus:outline-none"
          />
        </div>
      )}

      {error && (
        <div className="mt-4">
          <ErrorState message={error} />
        </div>
      )}

      {!repos && !error && (
        <div className="mt-6">
          <Loading />
        </div>
      )}

      {repos && repos.length === 0 && (
        <p className="mt-6 text-sm text-[var(--color-text-muted)]">
          No repositories yet. Create your first one.
        </p>
      )}

      {filtered && filtered.length === 0 && repos && repos.length > 0 && (
        <p className="mt-6 text-sm text-[var(--color-text-muted)]">
          No repositories match "{query}".
        </p>
      )}

      {filtered && filtered.length > 0 && (
        <ul className="mt-6 divide-y divide-[var(--color-border)] rounded-md border border-[var(--color-border)] bg-[var(--color-surface)]">
          {filtered.map((repo) => {
            const lastCommit = lastCommitAt[repo.name];
            return (
              <li key={repo.id}>
                <Link
                  to={`/${username}/${repo.name}`}
                  className="flex items-center justify-between gap-4 px-4 py-4 hover:bg-[var(--color-accent-bg)]"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <RepoIcon className="text-[var(--color-text-muted)]" />
                    <span className="truncate font-semibold text-[var(--color-accent)]">
                      {repo.name}
                    </span>
                  </div>
                  <span className="flex shrink-0 items-center gap-1 text-xs text-[var(--color-text-muted)]">
                    <ClockIcon />
                    {lastCommit
                      ? `Updated ${formatDistanceToNow(lastCommit, { addSuffix: true })}`
                      : `Created ${formatDistanceToNow(new Date(repo.createdAt), { addSuffix: true })}`}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
