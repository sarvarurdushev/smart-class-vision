import { useState } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { PlusIcon, PencilIcon, Trash2Icon, GraduationCap } from "lucide-react"

import type { Student } from "@/lib/database.types"
import { getStudents, getClassrooms, getBranches } from "@/lib/mock-data"
import { isDemoMode, supabase } from "@/lib/supabase"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

export const Route = createFileRoute("/admin/students")({
  component: StudentsPage,
})

const schema = z.object({
  classroom_id: z.string().optional(),
  full_name: z.string().min(2, "Name is required"),
  date_of_birth: z.string().optional(),
  gender: z.enum(["male", "female", "other"]).optional(),
  student_code: z.string().optional(),
  status: z.enum(["active", "inactive", "graduated", "transferred"]).default("active"),
})
type FormValues = z.infer<typeof schema>

const statusVariant: Record<Student["status"], "success" | "secondary" | "outline" | "info"> = {
  active: "success", inactive: "secondary", graduated: "info", transferred: "outline",
}

function StudentsPage() {
  const queryClient = useQueryClient()
  const { data: students = [], isLoading } = useQuery({
    queryKey: ["students"],
    queryFn: getStudents,
  })
  const { data: classrooms = [] } = useQuery({
    queryKey: ["classrooms"],
    queryFn: getClassrooms,
  })
  const { data: branches = [] } = useQuery({
    queryKey: ["branches"],
    queryFn: getBranches,
  })

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Student | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [classFilter, setClassFilter] = useState("all")

  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  })

  const filtered = classFilter === "all" ? students : students.filter((s) => s.classroom_id === classFilter)

  function openAdd() {
    setEditing(null)
    reset({ classroom_id: "", full_name: "", date_of_birth: "", gender: undefined, student_code: "", status: "active" })
    setOpen(true)
  }

  function openEdit(s: Student) {
    setEditing(s)
    reset({ classroom_id: s.classroom_id ?? "", full_name: s.full_name, date_of_birth: s.date_of_birth ?? "", gender: s.gender ?? undefined, student_code: s.student_code ?? "", status: s.status })
    setOpen(true)
  }

  async function onSubmit(values: FormValues) {
    const payload: Omit<Student, "id" | "created_at" | "updated_at"> = {
      classroom_id: values.classroom_id || null, full_name: values.full_name,
      date_of_birth: values.date_of_birth || null, gender: values.gender ?? null,
      student_code: values.student_code || null, nationality: "Uzbek", notes: null, status: values.status,
    }
    if (isDemoMode) {
      if (editing) {
        queryClient.setQueryData<Student[]>(["students"], (prev = []) =>
          prev.map((s) => s.id === editing.id ? { ...s, ...payload, updated_at: new Date().toISOString() } : s)
        )
        toast.success("Student updated (demo mode)")
      } else {
        queryClient.setQueryData<Student[]>(["students"], (prev = []) => [
          ...prev,
          { id: `s${Date.now()}`, ...payload, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
        ])
        toast.success("Student added (demo mode)")
      }
      setOpen(false); return
    }
    if (editing) {
      const { error } = await supabase.from("students").update(payload).eq("id", editing.id)
      if (error) { toast.error(error.message); return }
    } else {
      const { error } = await supabase.from("students").insert(payload)
      if (error) { toast.error(error.message); return }
    }
    toast.success(editing ? "Student updated" : "Student added")
    queryClient.invalidateQueries({ queryKey: ["students"] })
    setOpen(false)
  }

  async function handleDelete() {
    if (!deleteId) return
    if (isDemoMode) {
      queryClient.setQueryData<Student[]>(["students"], (prev = []) => prev.filter((s) => s.id !== deleteId))
      toast.success("Deleted (demo mode)")
    } else {
      const { error } = await supabase.from("students").delete().eq("id", deleteId)
      if (error) { toast.error(error.message); return }
      toast.success("Student deleted")
      queryClient.invalidateQueries({ queryKey: ["students"] })
    }
    setDeleteId(null)
  }

  function getClassName(id: string | null) {
    return classrooms.find((c) => c.id === id)?.name ?? "—"
  }

  function initials(name: string) {
    return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
  }

  if (isLoading) return <div className="p-6 text-muted-foreground text-sm">Loading…</div>

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <GraduationCap className="size-6" /> Students
          </h1>
          <p className="text-sm text-muted-foreground mt-1">{filtered.length} students</p>
        </div>
        <div className="flex gap-2">
          <Select value={classFilter} onValueChange={setClassFilter}>
            <SelectTrigger className="w-36">
              <SelectValue placeholder="All classes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All classes</SelectItem>
              {classrooms.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button onClick={openAdd} size="sm"><PlusIcon className="size-4" /> Add Student</Button>
        </div>
      </div>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>Code</TableHead>
              <TableHead>Classroom</TableHead>
              <TableHead>Gender</TableHead>
              <TableHead>Date of Birth</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-20">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((s) => (
              <TableRow key={s.id}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Avatar className="size-7">
                      <AvatarFallback className={`text-xs ${s.gender === "female" ? "bg-pink-100 text-pink-700" : "bg-blue-100 text-blue-700"}`}>
                        {initials(s.full_name)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-medium">{s.full_name}</span>
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground font-mono text-xs">{s.student_code ?? "—"}</TableCell>
                <TableCell>{getClassName(s.classroom_id)}</TableCell>
                <TableCell className="capitalize">{s.gender ?? "—"}</TableCell>
                <TableCell>{s.date_of_birth ?? "—"}</TableCell>
                <TableCell>
                  <Badge variant={statusVariant[s.status]}>{s.status}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(s)}><PencilIcon className="size-3.5" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => setDeleteId(s.id)}><Trash2Icon className="size-3.5 text-destructive" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground text-sm py-8">
                  No students found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>{editing ? "Edit Student" : "Add Student"}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="sfull">Full Name *</Label>
              <Input id="sfull" {...register("full_name")} placeholder="Azizbek Mirzayev" />
              {errors.full_name && <p className="text-xs text-destructive">{errors.full_name.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Classroom</Label>
                <Select value={watch("classroom_id") ?? ""} onValueChange={(v) => setValue("classroom_id", v)}>
                  <SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger>
                  <SelectContent>
                    {branches.map((branch) => {
                      const branchClasses = classrooms.filter((c) => c.branch_id === branch.id)
                      return branchClasses.length > 0 ? (
                        <div key={branch.id}>
                          <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">{branch.city}</div>
                          {branchClasses.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                        </div>
                      ) : null
                    })}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Gender</Label>
                <Select value={watch("gender") ?? ""} onValueChange={(v) => setValue("gender", v as "male" | "female" | "other")}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="sdob">Date of Birth</Label>
                <Input id="sdob" type="date" {...register("date_of_birth")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="scode">Student Code</Label>
                <Input id="scode" {...register("student_code")} placeholder="STU001" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select value={watch("status")} onValueChange={(v) => setValue("status", v as Student["status"])}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="graduated">Graduated</SelectItem>
                  <SelectItem value="transferred">Transferred</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>{editing ? "Save Changes" : "Add Student"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Delete Student?</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">This will delete the student record and all associated data.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
