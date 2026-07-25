import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { api, getApiErrorMessage } from "../lib/api";
import { RepoIcon } from "../components/icons";
import type { Repo } from "../lib/types";

export function NewRepo() {
  const { username } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.post<Repo>("/repos", { name });
      showToast(`Repository "${res.data.name}" created`);
      navigate(`/${username}/${res.data.name}`);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto mt-8 w-full max-w-2xl px-4">
      <div className="flex items-center gap-2">
        <RepoIcon className="h-6 w-6 text-[var(--color-text-muted)]" />
        <h1 className="text-2xl font-semibold text-[var(--color-text)]">
          Create a new repository
        </h1>
      </div>
      <p className="mt-2 text-sm text-[var(--color-text-muted)]">
        A repository contains all project files, including the revision history.
      </p>

      <hr className="my-6 border-[var(--color-border)]" />

      <form onSubmit={handleSubmit} className="flex max-w-md flex-col gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-[var(--color-text)]">
            Repository name
          </label>
          <div className="flex items-center gap-2">
            <span className="text-sm text-[var(--color-text-muted)]">
              {username} /
            </span>
            <input
              className="flex-1 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-text)] focus:border-[var(--color-accent)] focus:outline-none"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoFocus
            />
          </div>
          <p className="mt-1.5 text-xs text-[var(--color-text-muted)]">
            Great repository names are short and memorable.
          </p>
        </div>
        {error && <p className="text-sm text-[var(--color-danger)]">{error}</p>}
        <hr className="border-[var(--color-border)]" />
        <button
          type="submit"
          disabled={loading}
          className="w-fit rounded-md bg-[var(--color-accent)] px-3 py-2 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] disabled:opacity-50"
        >
          {loading ? "Creating..." : "Create repository"}
        </button>
      </form>
    </div>
  );
}
