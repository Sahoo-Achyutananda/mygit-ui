import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { formatDistanceToNow, format } from "date-fns";
import { getApiErrorMessage } from "../lib/api";
import { getCommits, type Commit } from "../lib/commits";
import { Loading } from "../components/Loading";
import { ErrorState } from "../components/ErrorState";
import { RepoTabs } from "../components/RepoTabs";
import { Avatar } from "../components/Avatar";
import { RepoIcon, CopyIcon, CheckIcon } from "../components/icons";

function groupByDay(commits: Commit[]): [string, Commit[]][] {
  const groups = new Map<string, Commit[]>();
  for (const commit of commits) {
    const key = format(commit.date, "MMMM d, yyyy");
    const group = groups.get(key);
    if (group) group.push(commit);
    else groups.set(key, [commit]);
  }
  return [...groups.entries()];
}

function HashChip({ hash, shortHash }: { hash: string; shortHash: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(hash);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <button
      onClick={handleCopy}
      title="Copy full SHA"
      className="flex shrink-0 items-center gap-1.5 rounded-md border border-[var(--color-border)] bg-[var(--color-accent-bg)] px-2 py-1 font-mono text-xs text-[var(--color-accent)] hover:bg-[var(--color-accent)] hover:text-white"
    >
      {shortHash}
      {copied ? <CheckIcon /> : <CopyIcon />}
    </button>
  );
}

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

  const groups = commits ? groupByDay(commits) : null;

  return (
    <div className="mx-auto mt-8 w-full max-w-4xl px-4">
      <div className="mb-4 flex items-center gap-2 text-xl">
        <RepoIcon className="text-[var(--color-text-muted)]" />
        <span className="text-[var(--color-text-muted)]">{owner}</span>
        <span className="text-[var(--color-text-muted)]">/</span>
        <span className="font-semibold text-[var(--color-text)]">{repo}</span>
      </div>

      {owner && repo && <RepoTabs owner={owner} repo={repo} active="commits" />}

      <div className="mt-4">
        {!commits && !error && <Loading />}
        {error && <ErrorState message={error} />}

        {commits && commits.length === 0 && (
          <p className="text-sm text-[var(--color-text-muted)]">No commits yet.</p>
        )}

        {groups?.map(([day, dayCommits]) => (
          <div
            key={day}
            className="mb-6 overflow-hidden rounded-md border border-[var(--color-border)]"
          >
            <div className="border-b border-[var(--color-border)] bg-[var(--color-accent-bg)] px-4 py-2 text-sm font-medium text-[var(--color-text)]">
              Commits on {day}
            </div>
            <ul className="divide-y divide-[var(--color-border)] bg-[var(--color-surface)]">
              {dayCommits.map((commit) => (
                <li
                  key={commit.hash}
                  className="flex items-center justify-between gap-4 px-4 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar name={commit.authorName} size="lg" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[var(--color-text)]">
                        {commit.message}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                        {commit.authorName} committed{" "}
                        {formatDistanceToNow(commit.date, { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                  <HashChip hash={commit.hash} shortHash={commit.shortHash} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
