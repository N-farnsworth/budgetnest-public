type CategoryListItem = {
  id: string;
  name: string;
  groupName: string | null;
};

type CategoryListProps = {
  categories: CategoryListItem[];
};

export function CategoryList({ categories }: CategoryListProps) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <h2 className="text-xl font-semibold">Categories</h2>

      {categories.length === 0 ? (
        <p className="mt-4 text-sm text-slate-400">
          No categories yet. Add your first category to start shaping this
          budget.
        </p>
      ) : (
        <div className="mt-5 space-y-3">
          {categories.map((category) => (
            <div
              key={category.id}
              className="rounded-xl border border-slate-800 bg-slate-950 p-4"
            >
              <p className="font-medium">{category.name}</p>

              <p className="mt-1 text-sm text-slate-500">
                {category.groupName ?? "Uncategorized group"}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}