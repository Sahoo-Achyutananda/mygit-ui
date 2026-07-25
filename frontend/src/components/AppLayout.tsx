import { Outlet } from "react-router-dom";
import { Header } from "./Header";

export function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <div className="flex-1">
        <Outlet />
      </div>
      <footer className="mt-16 border-t border-[var(--color-border)]">
        <div className="mx-auto max-w-4xl px-4 py-6 text-center text-xs text-[var(--color-text-muted)]">
          mygit &middot; built for learning git internals
        </div>
      </footer>
    </div>
  );
}
