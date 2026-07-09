import { ActionResult } from "@/lib/action-result";
import { CategoryRow } from "./CategoryRow";

type CategoryListItem = {
  id: string;
  name: string;
  groupName: string | null;
};

type CategoryListProps = {
  categories: CategoryListItem[];
  deleteAction: (categoryId: string) => void | Promise<void>;
  renameAction: (
    categoryId: string,
    prevState: ActionResult,
    formData: FormData,
  ) => Promise<ActionResult>;
};

export function CategoryList({
  categories,
  deleteAction,
  renameAction,
}: CategoryListProps) {
  return (
    <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-text-primary">Categories</h2>

      {categories.length === 0 ? (
        <p className="mt-4 text-sm text-text-secondary">
          No categories yet. Add your first category to start shaping this
          budget.
        </p>
      ) : (
        <div className="mt-5 space-y-3">
          {categories.map((category) => (
            <CategoryRow
              key={category.id}
              category={category}
              renameAction={renameAction.bind(null, category.id)}
              deleteAction={deleteAction.bind(null, category.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
