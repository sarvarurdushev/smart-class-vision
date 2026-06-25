import { createFileRoute } from "@tanstack/react-router"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { useState } from "react"
import { PlusIcon, PencilIcon, Trash2Icon, GitBranch } from "lucide-react"

import type { Branch } from "@/lib/database.types"
import { getBranches } from "@/lib/mock-data"
import { isDemoMode } from "@/lib/supabase"
import { supabase } from "@/lib/supabase"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

export const Route = createFileRoute("/admin/branches")({
  component: BranchesPage,
})

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  city: z.string().min(1, "City is required"),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email("Invalid email").or(z.literal("")).optional(),
  country: z.string().default("Uzbekistan"),
})
type FormValues = z.infer<typeof schema>

function BranchesPage() {
  const queryClient = useQueryClient()
  const { data: branches = [], isLoading } = useQuery({
    queryKey: ["branches"],
    queryFn: getBranches,
  })

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Branch | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  })

  function openAdd() {
    setEditing(null)
    reset({ name: "", city: "", address: "", phone: "", email: "", country: "Uzbekistan" })
    setOpen(true)
  }

  function openEdit(branch: Branch) {
    setEditing(branch)
    reset({
      name: branch.name, city: branch.city ?? "", address: branch.address ?? "",
      phone: branch.phone ?? "", email: branch.email ?? "", country: branch.country,
    })
    setOpen(true)
  }

  async function onSubmit(values: FormValues) {
    if (isDemoMode) {
      if (editing) {
        queryClient.setQueryData<Branch[]>(["branches"], (prev = []) =>
          prev.map((b) => b.id === editing.id ? { ...b, ...values, city: values.city, updated_at: new Date().toISOString() } : b)
        )
        toast.success("Branch updated (demo mode — not saved to database)")
      } else {
        const newBranch: Branch = {
          id: `b${Date.now()}`, ...values, city: values.city, address: values.address ?? null,
          phone: values.phone ?? null, email: values.email ?? null,
          created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
        }
        queryClient.setQueryData<Branch[]>(["branches"], (prev = []) => [...prev, newBranch])
        toast.success("Branch added (demo mode — not saved to database)")
      }
      setOpen(false)
      return
    }

    if (editing) {
      const { error } = await supabase.from("branches").update(values).eq("id", editing.id)
      if (error) { toast.error(error.message); return }
      toast.success("Branch updated")
    } else {
      const { error } = await supabase.from("branches").insert({
        name: values.name, city: values.city, country: values.country,
        address: values.address ?? null, phone: values.phone ?? null, email: values.email || null,
      })
      if (error) { toast.error(error.message); return }
      toast.success("Branch added")
    }
    queryClient.invalidateQueries({ queryKey: ["branches"] })
    setOpen(false)
  }

  async function handleDelete() {
    if (!deleteId) return
    if (isDemoMode) {
      queryClient.setQueryData<Branch[]>(["branches"], (prev = []) => prev.filter((b) => b.id !== deleteId))
      toast.success("Branch deleted (demo mode)")
    } else {
      const { error } = await supabase.from("branches").delete().eq("id", deleteId)
      if (error) { toast.error(error.message); return }
      toast.success("Branch deleted")
      queryClient.invalidateQueries({ queryKey: ["branches"] })
    }
    setDeleteId(null)
  }

  if (isLoading) return <div className="p-6 text-muted-foreground text-sm">Loading…</div>

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <GitBranch className="size-6" /> Branches
          </h1>
          <p className="text-sm text-muted-foreground mt-1">{branches.length} total branches</p>
        </div>
        <Button onClick={openAdd} size="sm">
          <PlusIcon className="size-4" /> Add Branch
        </Button>
      </div>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>City</TableHead>
              <TableHead>Country</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Email</TableHead>
              <TableHead className="w-20">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {branches.map((b) => (
              <TableRow key={b.id}>
                <TableCell className="font-medium">{b.name}</TableCell>
                <TableCell>{b.city ?? "—"}</TableCell>
                <TableCell>
                  <Badge variant="secondary">{b.country}</Badge>
                </TableCell>
                <TableCell className="text-muted-foreground">{b.phone ?? "—"}</TableCell>
                <TableCell className="text-muted-foreground">{b.email ?? "—"}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(b)}>
                      <PencilIcon className="size-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => setDeleteId(b.id)}>
                      <Trash2Icon className="size-3.5 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {branches.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground text-sm py-8">
                  No branches yet. Click "Add Branch" to get started.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Branch" : "Add Branch"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Branch Name *</Label>
              <Input id="name" {...register("name")} placeholder="Al-Farabi Academy — City" />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="city">City *</Label>
                <Input id="city" {...register("city")} placeholder="Tashkent" />
                {errors.city && <p className="text-xs text-destructive">{errors.city.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="country">Country</Label>
                <Input id="country" {...register("country")} placeholder="Uzbekistan" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="address">Address</Label>
              <Input id="address" {...register("address")} placeholder="Street address" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" {...register("phone")} placeholder="+998 71 ..." />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input id="email" {...register("email")} placeholder="branch@school.uz" />
                {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>
                {editing ? "Save Changes" : "Add Branch"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Branch?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            This will permanently delete the branch and all associated classrooms.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
