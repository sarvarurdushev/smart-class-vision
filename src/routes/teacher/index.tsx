import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/teacher/")({
  component: TeacherPlaceholder,
})

function TeacherPlaceholder() {
  return <div className="p-8 text-center text-muted-foreground">Teacher portal loading…</div>
}
