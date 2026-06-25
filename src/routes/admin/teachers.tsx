import { useState } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { PlusIcon, PencilIcon, Trash2Icon, Users } from "lucide-react"

import type { Teacher } from "@/lib/database.types"
import { getTeachers, getBranches } from "@/lib/mock-data"
import { isDemoMode, supabase } from "@/lib/supabase"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

export const Route = createFileRoute("/admin/teachers")({
  component: TeachersPage,
})

const schema = z.object({
  branch_id: z.string().min(1, "Branch is required"),
  full_name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email"),
  subject: z.string().optional(),
  phone: z.string().optional(),
  hire_date: z.string().optional(),
  status: z.enum(["active", "inactive"]).default("active"),
})
type FormValues = z.infer<typeof schema>

function TeachersPage() {
  const queryClient = useQueryClient()
  const { data: teachers = [], isLoading } = useQuery({
    queryKey: ["teachers"],
    queryFn: getTeachers,
  })
  const { data: branches = [] } = useQuery({
    queryKey: ["branches"],
    queryFn: getBranches,
  })

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Teacher | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  })

  function openAdd() {
    setEditing(null)
    reset({ branch_id: "", full_name: "", email: "", subject: "", phone: "", hire_date: "", status: "active" })
    setOpen(true)
  }

  function openEdit(t: Teacher) {
    setEditing(t)
    reset({ branch_id: t.branch_id, full_name: t.full_name, email: t.email, subject: t.subject ?? "", phone: t.phone ?? "", hire_date: t.hire_date ?? "", status: t.status })
    setOpen(true)
  }

  async function onSubmit(values: FormValues) {
    const payload = { ...values, subject: values.subject || null, phone: values.phone || null, hire_date: values.hire_date || null, profile_id: null }
    if (isDemoMode) {
      if (editing) {
        queryClient.setQueryData<Teacher[]>(["teachers"], (prev = []) =>
          prev.map((t) => t.id === editing.id ? { ...t, ...payload, updated_at: new Date().toISOString() } : t)
        )
        toast.success("Teacher updated (demo mode)")
      } else {
        queryClient.setQueryData<Teacher[]>(["teachers"], (prev = []) => [
          ...prev,
          { id: `t${Date.now()}`, ...payload, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
        ])
        toast.success("Teacher added (demo mode)")
      }
      setOpen(false); return
    }
    if (editing) {
      const { error } = await supabase.from("teachers").update(values).eq("id", editing.id)
      if (error) { toast.error(error.message); return }
    } else {
      const { error } = await supabase.from("teachers").insert(payload)
      if (error) { toast.error(error.message); return }
    }
    toast.success(editing ? "Teacher updated" : "Teacher added")
    queryClient.invalidateQueries({ queryKey: ["teachers"] })
    setOpen(false)
  }

  async function handleDelete() {
    if (!deleteId) return
    if (isDemoMode) {
      queryClient.setQueryData<Teacher[]>(["teachers"], (prev = []) => prev.filter((t) => t.id !== deleteId))
      toast.success("Deleted (demo mode)")
    } else {
      const { error } = await supabase.from("teachers").delete().eq("id", deleteId)
      if (error) { toast.error(error.message); return }
      toast.success("Teacher deleted")
      queryClient.invalidateQueries({ queryKey: ["teachers"] })
    }
    setDeleteId(null)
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
            <Users className="size-6" /> Teachers
          </h1>
          <p className="text-sm text-muted-foreground mt-1">{teachers.length} total teachers</p>
        </div>
        <Button onClick={openAdd} size="sm"><PlusIcon className="size-4" /> Add Teacher</Button>
      </div>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Teacher</TableHead>
              <TableHead>Branch</TableHead>
              <TableHead>Subject</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-20">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {teachers.map((t) => (
              <TableRow key={t.id}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Avatar className="size-7">
                      <AvatarFallback className="text-xs bg-blue-100 text-blue-700">{initials(t.full_name)}</AvatarFallback>
                    </Avatar>
                    <span className="font-medium">{t.full_name}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{branches.find((b) => b.id === t.branch_id)?.city ?? t.branch_id}</Badge>
                </TableCell>
                <TableCell>{t.subject ?? "—"}</TableCell>
                <TableCell className="text-muted-foreground">{t.email}</TableCell>
                <TableCell>
                  <Badge variant={t.status === "active" ? "success" : "secondary"}>{t.status}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(t)}><PencilIcon className="size-3.5" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => setDeleteId(t.id)}><Trash2Icon className="size-3.5 text-destructive" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {teachers.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground text-sm py-8">
                  No teachers found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>{editing ? "Edit Teacher" : "Add Teacher"}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Branch *</Label>
              <Select value={watch("branch_id")} onValueChange={(v) => setValue("branch_id", v)}>
                <SelectTrigger><SelectValue placeholder="Select branch" /></SelectTrigger>
                <SelectContent>{branches.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
              </Select>
              {errors.branch_id && <p className="text-xs text-destructive">{errors.branch_id.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tfull">Full Name *</Label>
              <Input id="tfull" {...register("full_name")} placeholder="Dilnoza Yusupova" />
              {errors.full_name && <p className="text-xs text-destructive">{errors.full_name.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="temail">Email *</Label>
                <Input id="temail" {...register("email")} placeholder="teacher@school.uz" />
                {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="tsubject">Subject</Label>
                <Input id="tsubject" {...register("subject")} placeholder="Mathematics" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="tphone">Phone</Label>
                <Input id="tphone" {...register("phone")} placeholder="+998 90 ..." />
              </div>
              <div className="space-y-1.5">
                <Label>Status</Label>
                <Select value={watch("status")} onValueChange={(v) => setValue("status", v as "active" | "inactive")}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>{editing ? "Save Changes" : "Add Teacher"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Delete Teacher?</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">This action cannot be undone.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
