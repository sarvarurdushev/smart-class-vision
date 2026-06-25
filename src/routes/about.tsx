import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/about")({
  component: AboutPage,
})

function AboutPage() {
  return (
    <section className="container mx-auto max-w-3xl px-4 py-20">
      <h1 className="text-3xl font-bold tracking-tight">About SmartClass Vision</h1>
      <p className="mt-4 text-muted-foreground">
        SmartClass Vision is a brand-new project. This page is rendered through
        TanStack Router's file-based routing — drop a new file in
        <code className="mx-1 rounded bg-muted px-1.5 py-0.5 text-sm">
          src/routes
        </code>
        and a route appears automatically.
      </p>
      <ul className="mt-6 list-inside list-disc space-y-2 text-muted-foreground">
        <li>Type-safe routing with TanStack Router</li>
        <li>Utility-first styling with TailwindCSS v4</li>
        <li>Accessible components from ShadCN UI</li>
        <li>Backend & auth powered by Supabase</li>
      </ul>
    </section>
  )
}
