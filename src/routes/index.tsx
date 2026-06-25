import { createFileRoute } from "@tanstack/react-router"

import { Button } from "@/components/ui/button"

export const Route = createFileRoute("/")({
  component: HomePage,
})

const stack = [
  "React 19",
  "TypeScript",
  "Vite",
  "TanStack Router",
  "TailwindCSS v4",
  "ShadCN UI",
  "Supabase",
]

function HomePage() {
  return (
    <section className="container mx-auto flex flex-col items-center gap-8 px-4 py-20 text-center">
      <div className="space-y-4">
        <span className="inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground">
          Fresh project · v0.1.0
        </span>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          SmartClass Vision
        </h1>
        <p className="mx-auto max-w-2xl text-balance text-muted-foreground">
          A modern classroom platform scaffolded with React, TypeScript, Vite,
          TanStack Router, TailwindCSS, ShadCN UI, and Supabase.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {stack.map((item) => (
          <span
            key={item}
            className="rounded-md border bg-card px-3 py-1.5 text-sm text-card-foreground shadow-xs"
          >
            {item}
          </span>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button asChild size="lg">
          <a
            href="https://github.com/sarvarurdushev/smart-class-vision"
            target="_blank"
            rel="noreferrer"
          >
            View on GitHub
          </a>
        </Button>
        <Button asChild variant="outline" size="lg">
          <a
            href="https://supabase.com/docs"
            target="_blank"
            rel="noreferrer"
          >
            Supabase Docs
          </a>
        </Button>
      </div>
    </section>
  )
}
