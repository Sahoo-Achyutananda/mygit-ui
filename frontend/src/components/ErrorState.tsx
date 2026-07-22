export function ErrorState({ message }: { message: string }) {
  return (
    <div className="rounded-lg border border-[var(--color-danger)] bg-[var(--color-surface)] px-4 py-3 text-sm text-[var(--color-danger)]">
      {message}
    </div>
  );
}
