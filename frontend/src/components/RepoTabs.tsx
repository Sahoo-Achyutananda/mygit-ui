import { Link } from "react-router-dom";
import { CodeIcon, CommitIcon } from "./icons";

interface RepoTabsProps {
  owner: string;
  repo: string;
  active: "code" | "commits";
}

export function RepoTabs({ owner, repo, active }: RepoTabsProps) {
  const tabClass = (tab: "code" | "commits") =>
    `flex items-center gap-1.5 border-b-2 px-1 py-2.5 text-sm font-medium ${
      active === tab
        ? "border-[var(--color-accent)] text-[var(--color-text)]"
        : "border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
    }`;

  return (
    <nav className="flex items-center gap-5 border-b border-[var(--color-border)]">
      <Link to={`/${owner}/${repo}`} className={tabClass("code")}>
        <CodeIcon />
        Code
      </Link>
      <Link to={`/${owner}/${repo}/commits`} className={tabClass("commits")}>
        <CommitIcon />
        Commits
      </Link>
    </nav>
  );
}
