import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/parent/")({
  component: ParentPlaceholder,
})

function ParentPlaceholder() {
  return <div className="p-8 text-center text-muted-foreground">Parent portal loading…</div>
}
