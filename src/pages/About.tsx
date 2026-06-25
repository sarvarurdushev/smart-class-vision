export default function AboutPage() {
  return (
    <section className="container mx-auto max-w-3xl px-4 py-20">
      <h1 className="text-3xl font-bold tracking-tight">About SmartClass Vision</h1>
      <p className="mt-4 text-muted-foreground">
        SmartClass Vision is a brand-new project. Routing is handled by
        React Router — pages live in
        <code className="mx-1 rounded bg-muted px-1.5 py-0.5 text-sm">
          src/pages
        </code>
        and are wired up in
        <code className="mx-1 rounded bg-muted px-1.5 py-0.5 text-sm">
          src/App.tsx
        </code>
        .
      </p>
      <ul className="mt-6 list-inside list-disc space-y-2 text-muted-foreground">
        <li>Client-side routing with React Router</li>
        <li>Utility-first styling with TailwindCSS v4</li>
        <li>Accessible components from ShadCN UI</li>
        <li>Backend & auth powered by Supabase</li>
      </ul>
    </section>
  )
}
