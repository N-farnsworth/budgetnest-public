"use client";

import { useState } from "react";
import { ActionResult } from "@/lib/action-result";
import { CategoryList } from "../_components/CategoryList";
import { AddCategoryModal } from "../../../_components/AddCategoryModal";

type CategoryItem = {
  id: string;
  name: string;
  groupName: string | null;
};

type CategoriesClientProps = {
  categories: CategoryItem[];
  existingGroups: string[];
  year: number;
  month: number;
  createAction: (prevState: ActionResult, formData: FormData) => Promise<ActionResult>;
  deleteAction: (categoryId: string) => void | Promise<void>;
  renameAction: (
    categoryId: string,
    prevState: ActionResult,
    formData: FormData,
  ) => Promise<ActionResult>;
};

export function CategoriesClient({
  categories,
  existingGroups,
  year,
  month,
  createAction,
  deleteAction,
  renameAction,
}: CategoriesClientProps) {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold">Categories</h1>
        <button
          onClick={() => setModalOpen(true)}
          className="bg-[#8a956b] text-white rounded-lg px-4 py-2 text-sm hover:bg-[#6b7a4b] transition"
        >
          Add Category
        </button>
      </div>

      <AddCategoryModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        existingGroups={existingGroups}
        year={year}
        month={month}
        action={createAction}
      />

      <CategoryList
        categories={categories}
        deleteAction={deleteAction}
        renameAction={renameAction}
      />
    </>
  );
}
