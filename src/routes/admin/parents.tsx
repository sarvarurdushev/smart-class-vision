import { useState } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { PlusIcon, Trash2Icon, Heart, Link2 } from "lucide-react"

import type { ParentStudent } from "@/lib/database.types"
import { getParentStudents, getProfiles, getStudents, getClassrooms } from "@/lib/mock-data"
import { isDemoMode, supabase } from "@/lib/supabase"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export const Route = createFileRoute("/admin/parents")({
  component: ParentsPage,
})

const schema = z.object({
  parent_name: z.string().min(2, "Parent name required"),
  parent_email: z.string().email("Valid email required"),
  student_id: z.string().min(1, "Student required"),
  relationship: z.enum(["parent", "guardian", "grandparent", "sibling", "other"]).default("parent"),
})
type FormValues = z.infer<typeof schema>

function ParentsPage() {
  const queryClient = useQueryClient()
  const { data: links = [], isLoading } = useQuery({
    queryKey: ["parent_students"],
    queryFn: getParentStudents,
  })
  const { data: profiles = [] } = useQuery({
    queryKey: ["profiles"],
    queryFn: getProfiles,
  })
  const { data: students = [] } = useQuery({
    queryKey: ["students"],
    queryFn: getStudents,
  })
  const { data: classrooms = [] } = useQuery({
    queryKey: ["classrooms"],
    queryFn: getClassrooms,
  })

  const [open, setOpen] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  })

  function openAdd() {
    reset({ parent_name: "", parent_email: "", student_id: "", relationship: "parent" })
    setOpen(true)
  }

  async function onSubmit(values: FormValues) {
    const fakeParentId = `parent-${Date.now()}`
    const newLink: ParentStudent = {
      id: `ps${Date.now()}`, parent_id: fakeParentId, student_id: values.student_id,
      relationship: values.relationship, is_primary: true, created_at: new Date().toISOString(),
    }
    if (isDemoMode) {
      queryClient.setQueryData<ParentStudent[]>(["parent_students"], (prev = []) => [...prev, newLink])
      toast.success(`Linked ${values.parent_name} to student (demo mode)`)
      setOpen(false); return
    }
    const { error } = await supabase.from("parent_students").insert({
      parent_id: fakeParentId, student_id: values.student_id,
      relationship: values.relationship, is_primary: true,
    })
    if (error) { toast.error(error.message); return }
    toast.success("Parent linked to student")
    queryClient.invalidateQueries({ queryKey: ["parent_students"] })
    setOpen(false)
  }

  async function handleDelete() {
    if (!deleteId) return
    if (isDemoMode) {
      queryClient.setQueryData<ParentStudent[]>(["parent_students"], (prev = []) => prev.filter((l) => l.id !== deleteId))
      toast.success("Link removed (demo mode)")
    } else {
      const { error } = await supabase.from("parent_students").delete().eq("id", deleteId)
      if (error) { toast.error(error.message); return }
      toast.success("Link removed")
      queryClient.invalidateQueries({ queryKey: ["parent_students"] })
    }
    setDeleteId(null)
  }

  function getStudentName(id: string) {
    return students.find((s) => s.id === id)?.full_name ?? id
  }

  function getStudentClass(id: string) {
    const student = students.find((s) => s.id === id)
    return classrooms.find((c) => c.id === student?.classroom_id)?.name ?? "—"
  }

  function getParentName(id: string) {
    return profiles.find((p) => p.id === id)?.full_name ?? id
  }

  if (isLoading) return <div className="p-6 text-muted-foreground text-sm">Loading…</div>

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Heart className="size-6" /> Parent Linking
          </h1>
          <p className="text-sm text-muted-foreground mt-1">{links.length} parent–student links</p>
        </div>
        <Button onClick={openAdd} size="sm"><PlusIcon className="size-4" /> Link Parent</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Link2 className="size-4" /> How it works
          </CardTitle>
          <CardDescription>
            Link a parent account to one or more students. Parents can then log in and see their
            children's attendance, feedback, and analytics in the Parent Portal.
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Parent</TableHead>
              <TableHead>Student</TableHead>
              <TableHead>Classroom</TableHead>
              <TableHead>Relationship</TableHead>
              <TableHead>Linked</TableHead>
              <TableHead className="w-16">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {links.map((link) => (
              <TableRow key={link.id}>
                <TableCell className="font-medium">{getParentName(link.parent_id)}</TableCell>
                <TableCell>{getStudentName(link.student_id)}</TableCell>
                <TableCell>
                  <Badge variant="outline">{getStudentClass(link.student_id)}</Badge>
                </TableCell>
                <TableCell className="capitalize">{link.relationship}</TableCell>
                <TableCell className="text-muted-foreground text-xs">
                  {new Date(link.created_at).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <Button variant="ghost" size="icon" onClick={() => setDeleteId(link.id)}>
                    <Trash2Icon className="size-3.5 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {links.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground text-sm py-8">
                  No parent links yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Link Parent to Student</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="pname">Parent Full Name *</Label>
              <Input id="pname" {...register("parent_name")} placeholder="Komil Mirzayev" />
              {errors.parent_name && <p className="text-xs text-destructive">{errors.parent_name.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pemail">Parent Email *</Label>
              <Input id="pemail" {...register("parent_email")} placeholder="parent@email.com" />
              {errors.parent_email && <p className="text-xs text-destructive">{errors.parent_email.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Student *</Label>
              <Select value={watch("student_id")} onValueChange={(v) => setValue("student_id", v)}>
                <SelectTrigger><SelectValue placeholder="Select student" /></SelectTrigger>
                <SelectContent>
                  {students.map((s) => <SelectItem key={s.id} value={s.id}>{s.full_name}</SelectItem>)}
                </SelectContent>
              </Select>
              {errors.student_id && <p className="text-xs text-destructive">{errors.student_id.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Relationship</Label>
              <Select value={watch("relationship")} onValueChange={(v) => setValue("relationship", v as ParentStudent["relationship"])}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="parent">Parent</SelectItem>
                  <SelectItem value="guardian">Guardian</SelectItem>
                  <SelectItem value="grandparent">Grandparent</SelectItem>
                  <SelectItem value="sibling">Sibling</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>Link Parent</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Remove Parent Link?</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">The parent will no longer have access to this student's data.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Remove Link</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
