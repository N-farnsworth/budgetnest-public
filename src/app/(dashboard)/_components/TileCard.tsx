interface TileCardProps {
  className?: string;
  title?: string;
  children: React.ReactNode;
}

export default function TileCard({ className, title, children }: TileCardProps) {
  return (
    <div
      className={`rounded-2xl border border-stone-200 bg-white shadow-sm p-5${className ? ` ${className}` : ""}`}
    >
      {title && (
        <h3 className="text-xs uppercase tracking-wide text-stone-500 mb-3">
          {title}
        </h3>
      )}
      {children}
    </div>
  );
}
