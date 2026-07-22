export interface Repo {
  id: number;
  name: string;
  ownerId: number;
  createdAt: string;
}

export interface TreeEntry {
  mode: string;
  name: string;
  hash: string;
}
