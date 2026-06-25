import { createRootRoute, Link, Outlet } from "@tanstack/react-router"
import { TanStackRouterDevtools } from "@tanstack/router-devtools"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

export const Route = createRootRoute({
  component: RootComponent,
})

function RootComponent() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b">
        <nav className="container mx-auto flex items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2 font-semibold">
            <span className="grid size-7 place-items-center rounded-md bg-primary text-primary-foreground text-sm">
              SV
            </span>
            SmartClass Vision
          </Link>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
              activeProps={{ className: "bg-accent text-accent-foreground" }}
              activeOptions={{ exact: true }}
            >
              Home
            </Link>
            <Link
              to="/about"
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
              activeProps={{ className: "bg-accent text-accent-foreground" }}
            >
              About
            </Link>
          </div>
        </nav>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <TanStackRouterDevtools position="bottom-right" />
    </div>
  )
}
