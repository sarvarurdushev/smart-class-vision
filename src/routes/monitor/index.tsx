import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/monitor/")({
  component: MonitorPlaceholder,
})

function MonitorPlaceholder() {
  return <div className="p-8 text-center text-muted-foreground">AI monitoring loading…</div>
}
