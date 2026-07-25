export function Loading() {
  return (
    <div className="flex flex-col gap-2">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="h-12 animate-pulse rounded-md bg-[var(--color-border)] opacity-50"
        />
      ))}
    </div>
  );
}
