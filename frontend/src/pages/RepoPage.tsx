import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import { formatDistanceToNow } from "date-fns";
import { FolderIcon, FileIcon, RepoIcon } from "../components/icons";
import { Loading } from "../components/Loading";
import { ErrorState } from "../components/ErrorState";
import { CodeBlock } from "../components/CodeBlock";
import { RepoTabs } from "../components/RepoTabs";
import { Avatar } from "../components/Avatar";
import { getApiErrorMessage } from "../lib/api";
import { isDir, resolvePath, getBlob, type ResolvedPath } from "../lib/repo";
import { getCommits, type Commit } from "../lib/commits";
import { highlight } from "../lib/highlight";
import { colorForFilename } from "../lib/fileColors";

export function RepoPage() {
  const { owner, repo, "*": splat } = useParams();
  const segments = splat ? splat.split("/").filter(Boolean) : [];
  const atRoot = segments.length === 0;

  const [resolved, setResolved] = useState<ResolvedPath | null>(null);
  const [blob, setBlob] = useState<string | null>(null);
  const [empty, setEmpty] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [latestCommit, setLatestCommit] = useState<Commit | null>(null);

  useEffect(() => {
    if (!owner || !repo) return;
    setResolved(null);
    setBlob(null);
    setEmpty(false);
    setError(null);

    resolvePath(owner, repo, segments)
      .then(setResolved)
      .catch((err) => {
        if (
          axios.isAxiosError(err) &&
          err.response?.status === 404 &&
          err.response.data?.error === "no commits yet"
        ) {
          setEmpty(true);
          return;
        }
        setError(getApiErrorMessage(err));
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [owner, repo, splat]);

  useEffect(() => {
    if (!owner || !repo || resolved?.type !== "file") return;
    getBlob(owner, repo, resolved.entry.hash)
      .then(setBlob)
      .catch((err) => setError(getApiErrorMessage(err)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolved]);

  useEffect(() => {
    if (!owner || !repo || !atRoot) return;
    getCommits(owner, repo)
      .then((commits) => setLatestCommit(commits[0] ?? null))
      .catch(() => {
        // best-effort — summary bar just doesn't render
      });
  }, [owner, repo, atRoot]);

  const sorted =
    resolved?.type === "dir"
      ? [...resolved.entries].sort((a, b) => {
          if (isDir(a) !== isDir(b)) return isDir(a) ? -1 : 1;
          return a.name.localeCompare(b.name);
        })
      : null;

  const fileName = segments[segments.length - 1];
  const highlighted =
    resolved?.type === "file" && blob !== null && fileName
      ? highlight(blob, fileName)
      : null;

  const loading = !resolved && !empty && !error;

  return (
    <div className="mx-auto mt-8 w-full max-w-4xl px-4">
      <div className="mb-4 flex items-center gap-2 text-xl">
        <RepoIcon className="text-[var(--color-text-muted)]" />
        <span className="text-[var(--color-text-muted)]">{owner}</span>
        <span className="text-[var(--color-text-muted)]">/</span>
        <span className="font-semibold text-[var(--color-text)]">{repo}</span>
      </div>

      {owner && repo && <RepoTabs owner={owner} repo={repo} active="code" />}

      <div className="mt-4">
        {!atRoot && (
          <nav className="mb-3 flex flex-wrap items-center gap-1 text-sm text-[var(--color-text-muted)]">
            <Link
              to={`/${owner}/${repo}`}
              className="font-medium hover:text-[var(--color-accent)] hover:underline"
            >
              {repo}
            </Link>
            {segments.map((segment, i) => (
              <span key={i} className="flex items-center gap-1">
                <span>/</span>
                <Link
                  to={`/${owner}/${repo}/${segments.slice(0, i + 1).join("/")}`}
                  className="hover:text-[var(--color-accent)] hover:underline"
                >
                  {segment}
                </Link>
              </span>
            ))}
          </nav>
        )}

        {loading && <Loading />}
        {error && <ErrorState message={error} />}
        {empty && (
          <p className="text-sm text-[var(--color-text-muted)]">
            This repository is empty — no commits yet.
          </p>
        )}

        {sorted && (
          <div className="overflow-hidden rounded-md border border-[var(--color-border)]">
            {atRoot && latestCommit && (
              <div className="flex items-center justify-between gap-4 border-b border-[var(--color-border)] bg-[var(--color-accent-bg)] px-4 py-2.5">
                <div className="flex min-w-0 items-center gap-2">
                  <Avatar name={latestCommit.authorName} size="sm" />
                  <span className="truncate text-sm text-[var(--color-text)]">
                    {latestCommit.message}
                  </span>
                </div>
                <Link
                  to={`/${owner}/${repo}/commits`}
                  className="shrink-0 text-xs text-[var(--color-text-muted)] hover:text-[var(--color-accent)] hover:underline"
                >
                  {formatDistanceToNow(latestCommit.date, { addSuffix: true })}
                </Link>
              </div>
            )}
            <table className="w-full border-collapse">
              <tbody>
                {sorted.length === 0 && (
                  <tr>
                    <td className="px-4 py-3 text-sm text-[var(--color-text-muted)]">
                      This folder is empty.
                    </td>
                  </tr>
                )}
                {sorted.map((entry) => (
                  <tr
                    key={entry.name}
                    className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-accent-bg)]"
                  >
                    <td className="px-4 py-2">
                      <Link
                        to={`/${owner}/${repo}/${[...segments, entry.name].join("/")}`}
                        className="flex items-center gap-2 text-[var(--color-text)] hover:text-[var(--color-accent)]"
                      >
                        {isDir(entry) ? (
                          <FolderIcon />
                        ) : (
                          <span className="flex items-center gap-2">
                            <span
                              className="h-2 w-2 shrink-0 rounded-full"
                              style={{ background: colorForFilename(entry.name) }}
                              aria-hidden="true"
                            />
                            <FileIcon />
                          </span>
                        )}
                        {entry.name}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {resolved?.type === "file" && blob !== null && highlighted && (
          <div className="mt-4">
            <CodeBlock code={blob} html={highlighted.html} language={highlighted.language} />
          </div>
        )}
      </div>
    </div>
  );
}
