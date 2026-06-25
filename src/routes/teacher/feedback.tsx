import { useState } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { useQuery } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { PlusCircle } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import type { Feedback, FeedbackCategory, FeedbackSentiment } from "@/lib/database.types"
import { getStudents, getTeachers } from "@/lib/mock-data"
import { createFeedback } from "@/services/feedback"

export const Route = createFileRoute("/teacher/feedback")({
  component: FeedbackPage,
})

const schema = z.object({
  student_id: z.string().min(1, "Select a student"),
  category: z.enum(["academic", "behavioral", "social", "general"] as const),
  sentiment: z.enum(["positive", "neutral", "negative"] as const),
  content: z.string().min(10, "Feedback must be at least 10 characters"),
  is_shared_with_parent: z.boolean().default(false),
})
type FormValues = z.infer<typeof schema>

const sentimentColors: Record<FeedbackSentiment, "default" | "secondary" | "destructive"> = {
  positive: "default",
  neutral: "secondary",
  negative: "destructive",
}

const categoryLabels: Record<FeedbackCategory, string> = {
  academic: "Academic",
  behavioral: "Behavioral",
  social: "Social",
  general: "General",
}

function FeedbackPage() {
  const { data: students = [] } = useQuery({ queryKey: ["students"], queryFn: getStudents })
  const { data: teachers = [] } = useQuery({ queryKey: ["teachers"], queryFn: getTeachers })

  const [feedbacks, setFeedbacks] = useState<Feedback[]>([])
  const [open, setOpen] = useState(false)

  const teacher = teachers[0]

  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { category: "academic", sentiment: "positive", is_shared_with_parent: true },
  })

  const watchedStudentId = watch("student_id")
  const watchedCategory = watch("category")
  const watchedSentiment = watch("sentiment")

  async function onSubmit(values: FormValues) {
    if (!teacher) {
      toast.error("No teacher profile found.")
      return
    }
    try {
      await createFeedback({
        student_id: values.student_id,
        teacher_id: teacher.id,
        classroom_id: students.find((s) => s.id === values.student_id)?.classroom_id ?? null,
        content: values.content,
        category: values.category,
        sentiment: values.sentiment,
        is_shared_with_parent: values.is_shared_with_parent,
      })
      const newFb: Feedback = {
        id: `f${Date.now()}`,
        student_id: values.student_id,
        teacher_id: teacher.id,
        classroom_id: students.find((s) => s.id === values.student_id)?.classroom_id ?? null,
        content: values.content,
        category: values.category,
        sentiment: values.sentiment,
        is_shared_with_parent: values.is_shared_with_parent,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      setFeedbacks((prev) => [newFb, ...prev])
      toast.success("Feedback submitted")
      setOpen(false)
      reset()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to submit feedback")
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Student Feedback</h1>
        <Button onClick={() => { reset(); setOpen(true) }}>
          <PlusCircle className="h-4 w-4 mr-2" />
          New Feedback
        </Button>
      </div>

      <div className="space-y-3">
        {feedbacks.map((fb) => {
          const student = students.find((s) => s.id === fb.student_id)
          return (
            <Card key={fb.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold text-sm">{student?.full_name}</p>
                    <p className="text-xs text-muted-foreground">{new Date(fb.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">{categoryLabels[fb.category]}</Badge>
                    <Badge variant={sentimentColors[fb.sentiment]} className="text-xs">{fb.sentiment}</Badge>
                    {fb.is_shared_with_parent && (
                      <Badge variant="secondary" className="text-xs">Shared with parent</Badge>
                    )}
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">{fb.content}</p>
              </CardContent>
            </Card>
          )
        })}
        {feedbacks.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center text-muted-foreground text-sm">
              No feedback yet. Click "New Feedback" to get started.
            </CardContent>
          </Card>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Submit Feedback</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Student</Label>
              <Select value={watchedStudentId} onValueChange={(v) => setValue("student_id", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select student" />
                </SelectTrigger>
                <SelectContent>
                  {students.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.full_name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.student_id && <p className="text-xs text-destructive">{errors.student_id.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select value={watchedCategory} onValueChange={(v) => setValue("category", v as FeedbackCategory)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(["academic", "behavioral", "social", "general"] as FeedbackCategory[]).map((c) => (
                      <SelectItem key={c} value={c}>{categoryLabels[c]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Sentiment</Label>
                <Select value={watchedSentiment} onValueChange={(v) => setValue("sentiment", v as FeedbackSentiment)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(["positive", "neutral", "negative"] as FeedbackSentiment[]).map((s) => (
                      <SelectItem key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Content</Label>
              <Textarea {...register("content")} rows={4} placeholder="Write your feedback here…" />
              {errors.content && <p className="text-xs text-destructive">{errors.content.message}</p>}
            </div>

            <div className="flex items-center gap-2">
              <input type="checkbox" id="share" {...register("is_shared_with_parent")} className="rounded border-border" />
              <Label htmlFor="share" className="cursor-pointer font-normal">Share with parent</Label>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Submitting…" : "Submit Feedback"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
