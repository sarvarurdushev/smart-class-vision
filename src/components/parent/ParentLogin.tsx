import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { GraduationCap, LogIn } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { useAuth } from "@/lib/auth"
import { isDemoMode } from "@/lib/supabase"
import { mockProfiles } from "@/lib/mock-data"

const schema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
})
type FormValues = z.infer<typeof schema>

const demoParents = mockProfiles.filter((p) => p.role === "parent")

export function ParentLogin() {
  const { signIn, signInDemo } = useAuth()
  const [isLoading, setIsLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  })

  async function onSubmit(values: FormValues) {
    setIsLoading(true)
    const { error } = await signIn(values.email, values.password)
    setIsLoading(false)
    if (error) toast.error(error)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <div className="w-full max-w-sm space-y-4">
        <div className="text-center mb-6">
          <GraduationCap className="h-10 w-10 text-primary mx-auto mb-2" />
          <h1 className="text-2xl font-bold">Parent Portal</h1>
          <p className="text-muted-foreground text-sm mt-1">Al-Farabi Academy</p>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Sign In</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="you@example.com" {...register("email")} />
                {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" placeholder="••••••••" {...register("password")} />
                {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
              </div>
              <Button type="submit" className="w-full" disabled={isLoading || isDemoMode}>
                <LogIn className="h-4 w-4 mr-2" />
                {isLoading ? "Signing in…" : "Sign In"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {isDemoMode && (
          <>
            <div className="flex items-center gap-2">
              <Separator className="flex-1" />
              <span className="text-xs text-muted-foreground">or try demo</span>
              <Separator className="flex-1" />
            </div>
            <div className="space-y-2">
              {demoParents.map((p) => (
                <Button
                  key={p.id}
                  variant="outline"
                  className="w-full"
                  onClick={() => signInDemo(p.id)}
                >
                  Continue as {p.full_name}
                </Button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
