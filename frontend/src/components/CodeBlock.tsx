import { useState } from "react";
import { CopyIcon, CheckIcon } from "./icons";

interface CodeBlockProps {
  code: string;
  html: string;
  language: string | null;
}

export function CodeBlock({ code, html, language }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const lines = code.length === 0 ? 0 : code.split("\n").length;

  async function handleCopy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-xs text-[var(--color-text-muted)]">
        <div className="flex items-center gap-4">
          <span>{formatSize(code.length)}</span>
          <span>{lines} lines</span>
          {language && <span className="uppercase">{language}</span>}
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 rounded-md border border-[var(--color-border)] px-2 py-1 hover:text-[var(--color-accent)]"
        >
          {copied ? <CheckIcon /> : <CopyIcon />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <div className="flex overflow-x-auto rounded-lg border border-[var(--color-border)] text-sm">
        <pre
          aria-hidden="true"
          className="select-none whitespace-pre px-3 py-4 text-right text-[var(--color-text-muted)]"
        >
          {Array.from({ length: lines }, (_, i) => i + 1).join("\n")}
        </pre>
        <pre className="flex-1 whitespace-pre px-4 py-4">
          <code
            className={language ? `language-${language}` : undefined}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </pre>
      </div>
    </div>
  );
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}
