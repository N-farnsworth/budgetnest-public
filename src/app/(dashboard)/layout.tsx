import IconRail from "./_components/IconRail"
import CommandPalette from "./_components/CommandPalette"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen">
      <IconRail />
      <main className="flex-1 md:ml-[44px] bg-[var(--color-cream)] min-h-screen overflow-y-auto">
        {children}
      </main>
      <CommandPalette />
    </div>
  )
}
