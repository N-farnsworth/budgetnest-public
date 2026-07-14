import IconRail from "./_components/IconRail"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen">
      <IconRail />
      <main className="flex-1 md:ml-[44px] bg-[#faf9f6] min-h-screen overflow-y-auto">
        {children}
      </main>
    </div>
  )
}
