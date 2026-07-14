"use client"

import { useState } from "react"
import { AddTransactionModal } from "../../../_components/AddTransactionModal"
import { AddCategoryModal } from "../../../_components/AddCategoryModal"

type Props = {
  categories: Array<{ id: string; name: string }>
  existingGroups: string[]
  year: number
  month: number
  createTransactionAction: any
  createCategoryAction: any
}

export function DashboardClient({
  categories,
  existingGroups,
  year,
  month,
  createTransactionAction,
  createCategoryAction,
}: Props) {
  const [showTransaction, setShowTransaction] = useState(false)
  const [showCategory, setShowCategory] = useState(false)

  return (
    <>
      {/* Floating action button */}
      <div className="fixed bottom-6 right-6 z-30 flex flex-col gap-2 items-end">
        <button
          onClick={() => setShowTransaction(true)}
          className="bg-[#8a956b] text-white rounded-full w-14 h-14 shadow-lg hover:bg-[#6b7a4b] active:scale-95 transition-transform duration-150 flex items-center justify-center text-2xl"
          title="Add transaction"
        >
          +
        </button>
      </div>

      <AddTransactionModal
        open={showTransaction}
        onClose={() => setShowTransaction(false)}
        categories={categories}
        year={year}
        month={month}
        action={createTransactionAction}
      />

      <AddCategoryModal
        open={showCategory}
        onClose={() => setShowCategory(false)}
        existingGroups={existingGroups}
        year={year}
        month={month}
        action={createCategoryAction}
      />
    </>
  )
}
