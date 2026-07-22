import { api } from "./api";
import type { TreeEntry } from "./types";

const DIR_MODE = "040000";

export function isDir(entry: TreeEntry): boolean {
  return entry.mode === DIR_MODE;
}

export async function getRootTreeHash(
  owner: string,
  repo: string
): Promise<string> {
  const res = await api.get<{ commitHash: string; tree: string }>(
    `/repos/${owner}/${repo}/root`
  );
  return res.data.tree;
}

export async function getTreeEntries(
  owner: string,
  repo: string,
  hash: string
): Promise<TreeEntry[]> {
  const res = await api.get<TreeEntry[]>(`/repos/${owner}/${repo}/tree/${hash}`);
  return res.data;
}

export async function getBlob(
  owner: string,
  repo: string,
  hash: string
): Promise<string> {
  const res = await api.get<string>(`/repos/${owner}/${repo}/blob/${hash}`, {
    responseType: "text",
  });
  return res.data;
}

export type ResolvedPath =
  | { type: "dir"; entries: TreeEntry[] }
  | { type: "file"; entry: TreeEntry };

// Walks from the root tree down through each path segment (by name). The
// last segment may be a file or a directory; everything before it must be
// a directory. Always starts from root so a fresh/reloaded URL resolves
// correctly without relying on cached hashes.
export async function resolvePath(
  owner: string,
  repo: string,
  segments: string[]
): Promise<ResolvedPath> {
  const rootHash = await getRootTreeHash(owner, repo);

  if (segments.length === 0) {
    return { type: "dir", entries: await getTreeEntries(owner, repo, rootHash) };
  }

  let hash = rootHash;
  for (const segment of segments.slice(0, -1)) {
    const entries = await getTreeEntries(owner, repo, hash);
    const match = entries.find((e) => e.name === segment && isDir(e));
    if (!match) throw new Error(`Path not found: ${segment}`);
    hash = match.hash;
  }

  const lastName = segments[segments.length - 1]!;
  const parentEntries = await getTreeEntries(owner, repo, hash);
  const match = parentEntries.find((e) => e.name === lastName);
  if (!match) throw new Error(`Path not found: ${lastName}`);

  if (isDir(match)) {
    return { type: "dir", entries: await getTreeEntries(owner, repo, match.hash) };
  }
  return { type: "file", entry: match };
}
