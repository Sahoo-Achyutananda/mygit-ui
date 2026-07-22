import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { useAuth } from "../context/AuthContext";
import { api, getApiErrorMessage } from "../lib/api";
import { getCommits } from "../lib/commits";
import { Loading } from "../components/Loading";
import { ErrorState } from "../components/ErrorState";
import type { Repo } from "../lib/types";

export function Dashboard() {
  const { username } = useAuth();
  const [repos, setRepos] = useState<Repo[] | null>(null);
  const [lastCommitAt, setLastCommitAt] = useState<Record<string, Date>>({});
  const [error, setError] = useState<string | null>(null);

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

  return (
    <div className="mx-auto mt-16 w-full max-w-3xl px-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-[var(--color-text)]">
          Repositories
        </h1>
        <Link
          to="/new"
          className="rounded-md bg-[var(--color-accent)] px-3 py-1.5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)]"
        >
          New repository
        </Link>
      </div>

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

      <ul className="mt-6 flex flex-col gap-3">
        {repos?.map((repo) => {
          const lastCommit = lastCommitAt[repo.name];
          return (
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
                    {lastCommit
                      ? `updated ${formatDistanceToNow(lastCommit, { addSuffix: true })}`
                      : `created ${formatDistanceToNow(new Date(repo.createdAt), { addSuffix: true })}`}
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
