import { useState } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { PlusIcon, PencilIcon, Trash2Icon, School } from "lucide-react"

import type { Classroom } from "@/lib/database.types"
import { getClassrooms, getBranches } from "@/lib/mock-data"
import { isDemoMode, supabase } from "@/lib/supabase"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

export const Route = createFileRoute("/admin/classrooms")({
  component: ClassroomsPage,
})

const schema = z.object({
  branch_id: z.string().min(1, "Branch is required"),
  name: z.string().min(2, "Name is required"),
  grade_level: z.string().optional(),
  academic_year: z.string().default("2024-2025"),
  capacity: z.coerce.number().min(1).max(100),
  room_number: z.string().optional(),
})
type FormValues = z.infer<typeof schema>

function ClassroomsPage() {
  const queryClient = useQueryClient()
  const { data: classrooms = [], isLoading } = useQuery({
    queryKey: ["classrooms"],
    queryFn: getClassrooms,
  })
  const { data: branches = [] } = useQuery({
    queryKey: ["branches"],
    queryFn: getBranches,
  })

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Classroom | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [branchFilter, setBranchFilter] = useState<string>("all")

  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  })

  const filtered = branchFilter === "all" ? classrooms : classrooms.filter((c) => c.branch_id === branchFilter)

  function openAdd() {
    setEditing(null)
    reset({ branch_id: "", name: "", grade_level: "", academic_year: "2024-2025", capacity: 30, room_number: "" })
    setOpen(true)
  }

  function openEdit(c: Classroom) {
    setEditing(c)
    reset({ branch_id: c.branch_id, name: c.name, grade_level: c.grade_level ?? "", academic_year: c.academic_year, capacity: c.capacity, room_number: c.room_number ?? "" })
    setOpen(true)
  }

  async function onSubmit(values: FormValues) {
    const payload = { ...values, grade_level: values.grade_level || null, room_number: values.room_number || null }
    if (isDemoMode) {
      if (editing) {
        queryClient.setQueryData<Classroom[]>(["classrooms"], (prev = []) =>
          prev.map((c) => c.id === editing.id ? { ...c, ...payload, updated_at: new Date().toISOString() } : c)
        )
        toast.success("Classroom updated (demo mode)")
      } else {
        queryClient.setQueryData<Classroom[]>(["classrooms"], (prev = []) => [
          ...prev,
          { id: `c${Date.now()}`, ...payload, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
        ])
        toast.success("Classroom added (demo mode)")
      }
      setOpen(false); return
    }
    if (editing) {
      const { error } = await supabase.from("classrooms").update(payload).eq("id", editing.id)
      if (error) { toast.error(error.message); return }
      toast.success("Classroom updated")
    } else {
      const { error } = await supabase.from("classrooms").insert(payload)
      if (error) { toast.error(error.message); return }
      toast.success("Classroom added")
    }
    queryClient.invalidateQueries({ queryKey: ["classrooms"] })
    setOpen(false)
  }

  async function handleDelete() {
    if (!deleteId) return
    if (isDemoMode) {
      queryClient.setQueryData<Classroom[]>(["classrooms"], (prev = []) => prev.filter((c) => c.id !== deleteId))
      toast.success("Deleted (demo mode)")
    } else {
      const { error } = await supabase.from("classrooms").delete().eq("id", deleteId)
      if (error) { toast.error(error.message); return }
      toast.success("Classroom deleted")
      queryClient.invalidateQueries({ queryKey: ["classrooms"] })
    }
    setDeleteId(null)
  }

  function getBranchName(id: string) {
    return branches.find((b) => b.id === id)?.city ?? id
  }

  if (isLoading) return <div className="p-6 text-muted-foreground text-sm">Loading…</div>

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <School className="size-6" /> Classrooms
          </h1>
          <p className="text-sm text-muted-foreground mt-1">{filtered.length} classrooms shown</p>
        </div>
        <div className="flex gap-2">
          <Select value={branchFilter} onValueChange={setBranchFilter}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="All branches" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All branches</SelectItem>
              {branches.map((b) => (
                <SelectItem key={b.id} value={b.id}>{b.city}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={openAdd} size="sm"><PlusIcon className="size-4" /> Add</Button>
        </div>
      </div>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Branch</TableHead>
              <TableHead>Grade Level</TableHead>
              <TableHead>Academic Year</TableHead>
              <TableHead>Capacity</TableHead>
              <TableHead>Room</TableHead>
              <TableHead className="w-20">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="font-medium">{c.name}</TableCell>
                <TableCell>
                  <Badge variant="outline">{getBranchName(c.branch_id)}</Badge>
                </TableCell>
                <TableCell>{c.grade_level ?? "—"}</TableCell>
                <TableCell>{c.academic_year}</TableCell>
                <TableCell>{c.capacity}</TableCell>
                <TableCell>{c.room_number ?? "—"}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(c)}><PencilIcon className="size-3.5" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => setDeleteId(c.id)}><Trash2Icon className="size-3.5 text-destructive" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground text-sm py-8">
                  No classrooms found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>{editing ? "Edit Classroom" : "Add Classroom"}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Branch *</Label>
              <Select value={watch("branch_id")} onValueChange={(v) => setValue("branch_id", v)}>
                <SelectTrigger><SelectValue placeholder="Select branch" /></SelectTrigger>
                <SelectContent>
                  {branches.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
                </SelectContent>
              </Select>
              {errors.branch_id && <p className="text-xs text-destructive">{errors.branch_id.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="cname">Class Name *</Label>
                <Input id="cname" {...register("name")} placeholder="Grade 7-A" />
                {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="grade">Grade Level</Label>
                <Input id="grade" {...register("grade_level")} placeholder="7th Grade" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="year">Academic Year</Label>
                <Input id="year" {...register("academic_year")} placeholder="2024-2025" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cap">Capacity</Label>
                <Input id="cap" type="number" {...register("capacity")} />
                {errors.capacity && <p className="text-xs text-destructive">{errors.capacity.message}</p>}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="room">Room Number</Label>
              <Input id="room" {...register("room_number")} placeholder="101" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>{editing ? "Save Changes" : "Add Classroom"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Delete Classroom?</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">This will permanently delete the classroom and its student assignments.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
