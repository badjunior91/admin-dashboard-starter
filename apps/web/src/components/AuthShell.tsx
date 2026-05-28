import type { ReactNode } from "react";

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,#d9f3eb,transparent_32%),linear-gradient(135deg,#f7f8fa_0%,#eef2f5_100%)] px-4 py-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-6xl items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="hidden lg:block">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-mint">Kill The Mouse</p>
          <h1 className="max-w-xl text-5xl font-semibold leading-tight text-ink">
            Ασφαλής είσοδος με καθαρό TypeScript skeleton.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-graphite">
            Dashboard layout, refresh sessions, reset password flow και ελληνικά μηνύματα έτοιμα για επέκταση.
          </p>
        </section>
        <section className="mx-auto w-full max-w-md rounded-lg border border-black/10 bg-white p-6 shadow-xl sm:p-8">
          {children}
        </section>
      </div>
    </main>
  );
}
