import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import { FolderIcon, FileIcon } from "../components/icons";
import { getApiErrorMessage } from "../lib/api";
import { isDir, resolvePath, getBlob, type ResolvedPath } from "../lib/repo";
import { highlight } from "../lib/highlight";

export function RepoPage() {
  const { owner, repo, "*": splat } = useParams();
  const segments = splat ? splat.split("/").filter(Boolean) : [];

  const [resolved, setResolved] = useState<ResolvedPath | null>(null);
  const [blob, setBlob] = useState<string | null>(null);
  const [empty, setEmpty] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  return (
    <div className="mx-auto mt-16 w-full max-w-3xl px-4">
      <div className="mb-4 flex items-center justify-between">
        <nav className="flex flex-wrap items-center gap-1 text-sm text-[var(--color-text-muted)]">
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
        <Link
          to={`/${owner}/${repo}/commits`}
          className="text-sm text-[var(--color-text-muted)] hover:text-[var(--color-accent)] hover:underline"
        >
          Commits
        </Link>
      </div>

      {error && <p className="text-sm text-[var(--color-danger)]">{error}</p>}
      {empty && (
        <p className="text-sm text-[var(--color-text-muted)]">
          This repository is empty — no commits yet.
        </p>
      )}

      {sorted && (
        <table className="w-full border-collapse overflow-hidden rounded-lg border border-[var(--color-border)]">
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
                className="border-b border-[var(--color-border)] last:border-0"
              >
                <td className="px-4 py-2">
                  <Link
                    to={`/${owner}/${repo}/${[...segments, entry.name].join("/")}`}
                    className="flex items-center gap-2 text-[var(--color-text)] hover:text-[var(--color-accent)]"
                  >
                    {isDir(entry) ? <FolderIcon /> : <FileIcon />}
                    {entry.name}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {resolved?.type === "file" && blob !== null && (
        <div>
          <div className="mb-2 flex items-center gap-4 text-xs text-[var(--color-text-muted)]">
            <span>{formatSize(blob.length)}</span>
            <span>{blob.length === 0 ? 0 : blob.split("\n").length} lines</span>
            {highlighted?.language && (
              <span className="uppercase">{highlighted.language}</span>
            )}
          </div>
          <pre className="overflow-x-auto rounded-lg border border-[var(--color-border)] p-4 text-sm">
            <code
              className={
                highlighted?.language ? `language-${highlighted.language}` : undefined
              }
              dangerouslySetInnerHTML={{ __html: highlighted?.html ?? "" }}
            />
          </pre>
        </div>
      )}
    </div>
  );
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}
