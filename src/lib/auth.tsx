import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import type { User, Session } from "@supabase/supabase-js"
import { supabase, isDemoMode } from "./supabase"

type AuthState = {
  user: User | null
  session: Session | null
  loading: boolean
  demoParentId: string | null
}

type AuthContextType = AuthState & {
  signIn: (email: string, password: string) => Promise<{ error: string | null }>
  signOut: () => Promise<void>
  signInDemo: (parentId: string) => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ user: null, session: null, loading: true, demoParentId: null })

  useEffect(() => {
    if (isDemoMode) {
      setState({ user: null, session: null, loading: false, demoParentId: null })
      return
    }
    supabase.auth.getSession().then(({ data }) => {
      setState({ user: data.session?.user ?? null, session: data.session, loading: false, demoParentId: null })
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setState((prev) => ({ ...prev, user: session?.user ?? null, session, loading: false }))
    })
    return () => subscription.unsubscribe()
  }, [])

  async function signIn(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return { error: error?.message ?? null }
  }

  async function signOut() {
    if (!isDemoMode) await supabase.auth.signOut()
    setState({ user: null, session: null, loading: false, demoParentId: null })
  }

  function signInDemo(parentId: string) {
    setState((prev) => ({ ...prev, demoParentId: parentId }))
  }

  return (
    <AuthContext.Provider value={{ ...state, signIn, signOut, signInDemo }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
