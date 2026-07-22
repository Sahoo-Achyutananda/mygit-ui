import { api } from "./api";
import type { TreeEntry } from "./types";

const DIR_MODE = "040000";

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

// Walks from the root tree down through each path segment (by name) to find
// the tree hash for a nested folder, then returns its entries.
export async function resolvePathEntries(
  owner: string,
  repo: string,
  segments: string[]
): Promise<TreeEntry[]> {
  let hash = await getRootTreeHash(owner, repo);

  for (const segment of segments) {
    const entries = await getTreeEntries(owner, repo, hash);
    const match = entries.find(
      (e) => e.name === segment && e.mode === DIR_MODE
    );
    if (!match) throw new Error(`Path not found: ${segment}`);
    hash = match.hash;
  }

  return getTreeEntries(owner, repo, hash);
}

export function isDir(entry: TreeEntry): boolean {
  return entry.mode === DIR_MODE;
}
