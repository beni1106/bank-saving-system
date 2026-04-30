"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">

      {/* NAVBAR */}
      <nav className="flex items-center justify-between px-6 md:px-10 py-5 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-sm">
            🏦
          </div>

          <div>
            <p className="font-heading text-base leading-none">
              VaultBank
            </p>
            <p className="text-[10px] tracking-widest text-muted-foreground">
              SAVING SYSTEM
            </p>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2 text-xs text-primary border border-border px-3 py-1 rounded-full bg-muted/40">
          <span className="w-2 h-2 bg-accent rounded-full animate-pulse"></span>
          SYSTEM ACTIVE
        </div>
      </nav>

      {/* HERO */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-6">

        <p className="text-[11px] tracking-[0.35em] text-primary mb-4">
          BANK SAVING SYSTEM
        </p>

        <h1 className="font-heading text-3xl md:text-5xl font-bold leading-tight mb-6">
          Kelola Tabungan <br />
          <span className="text-primary">dengan Cerdas</span>
        </h1>

        <p className="text-sm text-muted-foreground max-w-md mb-10 leading-relaxed">
          Platform perbankan terpadu untuk mengelola nasabah, rekening,
          dan deposito dengan sistem yang aman dan efisien.
        </p>

        <Link
          href="/login/admin"
          className="btn-primary flex items-center gap-2 px-6 py-3"
        >
          Login ke Dashboard
          <ArrowRight size={16} />
        </Link>
      </main>

      {/* FEATURES */}
      <section className="grid grid-cols-1 md:grid-cols-3 border-t border-border">
        {[
          {
            title: "Manajemen Nasabah",
            desc: "Kelola data customer dengan aman dan terstruktur.",
          },
          {
            title: "Deposito & Bunga",
            desc: "Perhitungan bunga otomatis dan akurat.",
          },
          {
            title: "Transaksi Aman",
            desc: "Sistem transaksi dengan konsistensi data terjamin.",
          },
        ].map((f) => (
          <div
            key={f.title}
            className="p-6 border-b md:border-b-0 md:border-r border-border last:border-r-0 hover:bg-muted/40 transition"
          >
            <div className="mb-3 w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              ●
            </div>

            <h3 className="font-heading text-base font-semibold mb-1">
              {f.title}
            </h3>

            <p className="text-sm text-muted-foreground">
              {f.desc}
            </p>
          </div>
        ))}
      </section>

      {/* FOOTER */}
      <footer className="text-center text-xs text-muted-foreground py-4 border-t border-border">
        © 2026 VaultBank · Bank Saving System
      </footer>
    </div>
  );
}