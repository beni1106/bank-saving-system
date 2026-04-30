"use client";

import { useEffect, useState } from "react";

export default function Topbar() {
  const [dateStr, setDateStr] = useState("");

  useEffect(() => {
    const update = () => {
      setDateStr(
        new Date().toLocaleDateString("id-ID", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      );
    };
    update();
    // Update setiap menit (jaga-jaga kalau user buka di tengah malam)
    const interval = setInterval(update, 60_000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="h-16 border-b border-border bg-card flex items-center justify-between px-6">
      <div>
        <h2 className="font-heading text-lg">Dashboard</h2>
        <p className="text-xs text-muted-foreground">
          Kelola rekening dan transaksi Anda
        </p>
      </div>
      <div className="text-sm text-muted-foreground">{dateStr}</div>
    </div>
  );
}