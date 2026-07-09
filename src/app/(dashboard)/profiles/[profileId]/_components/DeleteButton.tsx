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
      className="rounded-xl bg-mauve px-3 py-2 text-sm font-medium text-white transition hover:bg-mauve-light"
    >
      Delete
    </button>
  );
}
