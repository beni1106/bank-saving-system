interface Props {
  account: any;
}

export default function AccountCard({ account }: Props) {
  return (
    <div className="card-surface">
      <div className="flex justify-between items-center mb-2">
        <p className="text-xs text-muted-foreground">
          #{account.id}
        </p>
        <span className="badge-accent">
          {account.deposito_name}
        </span>
      </div>

      <h3 className="font-semibold">{account.packet}</h3>

      <p className="text-xl font-heading mt-2 balance">
        Rp {account.balance.toLocaleString("id-ID")}
      </p>

      <div className="flex justify-between items-center mt-4">
        <span className="text-xs text-accent">
          {account.yearly_return}% / tahun
        </span>

        <div className="flex gap-2">
          <button className="btn-secondary text-xs px-3 py-1">
            Setor
          </button>
          <button className="btn-danger text-xs px-3 py-1">
            Tarik
          </button>
        </div>
      </div>
    </div>
  );
}