"use client";

type DeleteButtonProps = {
  action: () => void | Promise<void>;
};

export function DeleteButton({ action }: DeleteButtonProps) {
  return (
    <button
      type="button"
      onClick={() => {
        if (window.confirm("Delete this transaction? This cannot be undone.")) {
          action();
        }
      }}
      className="rounded-lg border border-rose-400/40 px-3 py-2 text-sm font-medium text-rose-300 transition hover:border-rose-300 hover:bg-rose-400/10"
    >
      Delete
    </button>
  );
}
