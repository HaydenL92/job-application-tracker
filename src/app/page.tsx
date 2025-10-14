import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "./api/auth/[...nextauth]/route";

export default async function Home() {
  const session = await getServerSession(authOptions);

  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-8 space-y-6">
      <h1 className="text-3xl font-bold">Welcome to Job Tracker</h1>
      <p className="text-gray-400">Manage your applications easily.</p>

      <div className="flex space-x-4">
        {session ? (
          <>
            <Link
              href="/applications"
              className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
            >
              Go to Applications
            </Link>

            <a
              href="/api/auth/signout"
              className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700"
            >
              Sign Out
            </a>
          </>
        ) : (
          <a
            href="/api/auth/signin?callbackUrl=/applications"
            className="px-4 py-2 rounded bg-green-600 text-white hover:bg-green-700"
          >
            Sign In
          </a>
        )}
      </div>
    </main>
  );
}
