import { useParams } from "react-router-dom";

export function CommitsPage() {
  const { owner, repo } = useParams();

  return (
    <div className="mx-auto mt-16 w-full max-w-3xl px-4">
      <h1 className="text-2xl font-semibold text-gray-900">
        {owner}/{repo} — Commits
      </h1>
      <p className="mt-4 text-sm text-gray-600">
        Commit history coming in Day 25.
      </p>
    </div>
  );
}
