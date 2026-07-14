import Link from "next/link"

function formatRelativeDate(dateStr: string): string {
  const date = new Date(dateStr)
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const target = new Date(date)
  target.setHours(0, 0, 0, 0)

  const diffMs = today.getTime() - target.getTime()
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24))

  if (diffDays === 0) return "Today"
  if (diffDays === 1) return "Yesterday"

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })
}

function formatAmount(cents: number): { text: string; className: string } {
  const formatted = (Math.abs(cents) / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  })

  if (cents < 0) {
    return { text: `-${formatted}`, className: "text-[#8a6060]" }
  }
  return { text: `+${formatted}`, className: "text-[#8a956b]" }
}

interface Transaction {
  id: string
  payee: string
  categoryName: string | null
  amountCents: number
  date: string
}

interface RecentTransactionsTileProps {
  transactions: Transaction[]
  profileId: string
}

export function RecentTransactionsTile({
  transactions,
  profileId,
}: RecentTransactionsTileProps) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white shadow-sm p-5 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-xs uppercase tracking-wide text-stone-500">
          Recent Transactions
        </h3>
        <Link
          href={`/profiles/${profileId}/transactions`}
          className="text-xs text-[#8a956b]"
        >
          View all &rarr;
        </Link>
      </div>

      <div className="space-y-2">
        {transactions.map((tx) => {
          const amount = formatAmount(tx.amountCents)

          return (
            <div key={tx.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-[#f0ebe0] transition-colors duration-150">
              <div className="w-8 h-8 bg-[#faf8f5] rounded-lg flex items-center justify-center text-xs font-medium text-stone-500">
                {tx.payee.charAt(0).toUpperCase()}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm truncate">{tx.payee}</p>
                <p className="text-xs text-stone-400">
                  {tx.categoryName ?? "Uncategorized"} &middot;{" "}
                  {formatRelativeDate(tx.date)}
                </p>
              </div>

              <span className={`text-sm font-medium ${amount.className}`}>
                {amount.text}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
