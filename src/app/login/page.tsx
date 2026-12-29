import { LoginForm } from "./LoginForm";

export const metadata = { title: "Sign in · Life Planner" };

// There is deliberately no sign-up page: each copy of this app has exactly one
// user, created in the Supabase dashboard.
export default function LoginPage() {
  return (
    <main className="pt-safe mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6 pb-16">
      <h1 className="text-3xl font-bold">Life Planner</h1>
      <p className="mt-1 mb-8 text-zinc-600 dark:text-zinc-400">Sign in to see your day.</p>
      <LoginForm />
    </main>
  );
}
