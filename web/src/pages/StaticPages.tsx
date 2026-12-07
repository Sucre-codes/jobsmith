import type { ReactNode } from "react";


export function Page({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="w-full max-w-2xl py-6">
      <h1 className="text-3xl font-semibold text-ink sm:text-4xl">{title}</h1>
      <div className="mt-6 flex flex-col gap-4 text-base leading-relaxed text-soft">{children}</div>
    </article>
  );
}

