type ConnectedBanksProps = {
  plaidItems: { id: string; institutionName: string | null }[];
};

export function ConnectedBanks({ plaidItems }: ConnectedBanksProps) {
  if (plaidItems.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {plaidItems.map((item) => (
        <span
          key={item.id}
          className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-400/10 px-3 py-1 text-sm text-emerald-300"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          {item.institutionName ?? "Connected account"}
        </span>
      ))}
    </div>
  );
}
