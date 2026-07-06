type CategoryFormProps = {
  action: (formData: FormData) => void | Promise<void>;
};

export function CategoryForm({ action }: CategoryFormProps) {
  return (
    <form
      action={action}
      className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
    >
      <h2 className="text-xl font-semibold">Add category</h2>

      <p className="mt-2 text-sm text-slate-400">
        Create a budget bucket for this profile.
      </p>

      <div className="mt-5 space-y-3">
        <input
          name="name"
          required
          maxLength={40}
          placeholder="Category name"
          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-400"
        />

        <input
          name="groupName"
          placeholder="Group, like Monthly Bills"
          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-400"
        />

        <button
          type="submit"
          className="w-full rounded-lg bg-emerald-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-emerald-300"
        >
          Add Category
        </button>
      </div>
    </form>
  );
}