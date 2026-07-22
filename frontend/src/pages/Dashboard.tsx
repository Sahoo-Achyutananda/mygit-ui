import { useAuth } from "../context/AuthContext";

export function Dashboard() {
  const { logout } = useAuth();

  return (
    <div className="mx-auto mt-16 w-full max-w-3xl px-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
        <button
          onClick={logout}
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
        >
          Log out
        </button>
      </div>
      <p className="mt-4 text-sm text-gray-600">
        Repo list coming in Day 23.
      </p>
    </div>
  );
}
