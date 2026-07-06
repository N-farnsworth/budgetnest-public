type CategoryOption = {
  id: string;
  name: string;
};

type TransactionFormProps = {
  categories: CategoryOption[];
  action: (formData: FormData) => void | Promise<void>;
};

export function TransactionForm({ categories, action }: TransactionFormProps) {
  return (
    <form
      action={action}
      className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
    >
      <h2 className="text-xl font-semibold">Add transaction</h2>

      <p className="mt-2 text-sm text-slate-400">
        Track income or spending manually.
      </p>

      <div className="mt-5 space-y-3">
        <input
          name="date"
          type="date"
          required
          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-emerald-400"
        />

        <input
          name="payee"
          placeholder="Payee, like H-E-B or Paycheck"
          required
          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-400"
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <input
            name="amount"
            placeholder="Amount, like 12.34"
            inputMode="decimal"
            required
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-400"
          />

          <select
            name="type"
            defaultValue="outflow"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-emerald-400"
          >
            <option value="outflow">Outflow</option>
            <option value="inflow">Inflow</option>
          </select>
        </div>

        <select
          name="categoryId"
          defaultValue=""
          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-emerald-400"
        >
          <option value="">Uncategorized</option>

          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        <input
          name="notes"
          placeholder="Notes, optional"
          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-400"
        />

        <button
          type="submit"
          className="w-full rounded-lg bg-emerald-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-emerald-300"
        >
          Add Transaction
        </button>
      </div>
    </form>
  );
}