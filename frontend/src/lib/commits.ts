import { api } from "./api";

interface CommitLogEntry {
  hash: string;
  author: string;
  message: string;
}

export interface Commit {
  hash: string;
  shortHash: string;
  authorName: string;
  date: Date;
  message: string;
}

// author is stored as "name <email> <unix-timestamp> <tz-offset>"
const AUTHOR_RE = /^(.*) <[^>]*> (\d+) [+-]\d{4}$/;

function parseAuthor(author: string): { name: string; date: Date } {
  const match = author.match(AUTHOR_RE);
  if (!match) return { name: author, date: new Date(0) };
  const [, name, timestamp] = match;
  return { name: name!, date: new Date(Number(timestamp) * 1000) };
}

export async function getCommits(owner: string, repo: string): Promise<Commit[]> {
  const res = await api.get<CommitLogEntry[]>(`/repos/${owner}/${repo}/commits`);
  return res.data.map((entry) => {
    const { name, date } = parseAuthor(entry.author);
    return {
      hash: entry.hash,
      shortHash: entry.hash.slice(0, 7),
      authorName: name,
      date,
      message: entry.message,
    };
  });
}
