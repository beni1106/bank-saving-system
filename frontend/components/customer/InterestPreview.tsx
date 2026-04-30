interface Props {
  accounts: any[];
}

export default function InterestPreview({ accounts }: Props) {
  const total = accounts.reduce((acc, a) => acc + a.balance, 0);

  return (
    <div className="card-surface">
      <h3 className="font-heading text-sm mb-3">
        Proyeksi Bunga (6 Bulan)
      </h3>

      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Total Pokok</span>
          <span>Rp {total.toLocaleString("id-ID")}</span>
        </div>
      </div>
    </div>
  );
}