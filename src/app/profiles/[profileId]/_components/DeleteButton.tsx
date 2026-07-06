"use client";

type DeleteButtonProps = {
  action: () => void | Promise<void>;
  confirmMessage?: string;
};

export function DeleteButton({
  action,
  confirmMessage = "Delete this item? This cannot be undone.",
}: DeleteButtonProps) {
  return (
    <button
      type="button"
      onClick={() => {
        if (window.confirm(confirmMessage)) {
          action();
        }
      }}
      className="rounded-lg border border-rose-400/40 px-3 py-2 text-sm font-medium text-rose-300 transition hover:border-rose-300 hover:bg-rose-400/10"
    >
      Delete
    </button>
  );
}
