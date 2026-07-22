import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import { FolderIcon, FileIcon } from "../components/icons";
import { getApiErrorMessage } from "../lib/api";
import { isDir, resolvePathEntries } from "../lib/repo";
import type { TreeEntry } from "../lib/types";

export function RepoPage() {
  const { owner, repo, "*": splat } = useParams();
  const segments = splat ? splat.split("/").filter(Boolean) : [];

  const [entries, setEntries] = useState<TreeEntry[] | null>(null);
  const [empty, setEmpty] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!owner || !repo) return;
    setEntries(null);
    setEmpty(false);
    setError(null);

    resolvePathEntries(owner, repo, segments)
      .then(setEntries)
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

  const sorted = entries
    ? [...entries].sort((a, b) => {
        if (isDir(a) !== isDir(b)) return isDir(a) ? -1 : 1;
        return a.name.localeCompare(b.name);
      })
    : null;

  return (
    <div className="mx-auto mt-16 w-full max-w-3xl px-4">
      <nav className="mb-4 flex flex-wrap items-center gap-1 text-sm text-[var(--color-text-muted)]">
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
                  {isDir(entry) ? (
                    <Link
                      to={`/${owner}/${repo}/${[...segments, entry.name].join("/")}`}
                      className="flex items-center gap-2 text-[var(--color-text)] hover:text-[var(--color-accent)]"
                    >
                      <FolderIcon />
                      {entry.name}
                    </Link>
                  ) : (
                    <span className="flex items-center gap-2 text-[var(--color-text)]">
                      <FileIcon />
                      {entry.name}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
