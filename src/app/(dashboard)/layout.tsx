import IconRail from "./_components/IconRail"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen">
      <IconRail />
      <main className="flex-1 md:ml-[44px] bg-[#f0ebe0] min-h-screen overflow-y-auto">
        {children}
      </main>
    </div>
  )
}
