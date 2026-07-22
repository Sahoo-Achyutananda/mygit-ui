import { useParams } from "react-router-dom";

export function RepoPage() {
  const { owner, repo } = useParams();

  return (
    <div className="mx-auto mt-16 w-full max-w-3xl px-4">
      <h1 className="text-2xl font-semibold text-gray-900">
        {owner}/{repo}
      </h1>
      <p className="mt-4 text-sm text-gray-600">
        File browser coming in Day 24.
      </p>
    </div>
  );
}
