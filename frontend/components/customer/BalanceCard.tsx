interface Props {
  totalBalance: number;
}

export default function BalanceCard({ totalBalance }: Props) {
  return (
    <div className="bg-primary text-primary-foreground rounded-xl p-6">
      <p className="text-sm opacity-80">Total Saldo</p>

      <h1 className="text-3xl font-heading mt-1 balance">
        Rp {totalBalance.toLocaleString("id-ID")}
      </h1>

      <div className="flex gap-3 mt-4">
        <button className="btn-secondary text-sm">Setor</button>
        <button className="btn-primary text-sm">Tarik</button>
      </div>
    </div>
  );
}