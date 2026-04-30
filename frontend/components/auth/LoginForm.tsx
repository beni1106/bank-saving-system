"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, User, ShieldCheck, Eye, EyeOff } from "lucide-react";
import { adminLogin, customerLogin } from "@/lib/api";

interface LoginFormProps {
  role: "admin" | "customer";
}

export default function LoginForm({ role }: LoginFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [id, setId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!name || !id) return;

    setError("");
    setLoading(true);

    try {
      const payload = { name, id };

      const res =
        role === "admin"
          ? await adminLogin(payload)
          : await customerLogin(payload);

      localStorage.setItem("user", JSON.stringify(res.data.user));

      // ✅ FIX: customer redirect ke /customer-client
      router.push(role === "admin" ? "/dashboard" : "/customer-client");
    } catch (err: any) {
      const msg =
        err?.response?.data?.message || "Login gagal. Coba lagi.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleLogin();
      }}
      className="login-wrapper"
    >
      <div className="login-card">

        {/* LEFT PANEL */}
        <div className="left-panel">
          <div className="blob blob-1" />
          <div className="blob blob-2" />
          <div className="blob blob-3" />
          <div className="blob blob-4" />
          <div className="blob blob-5" />
          <div className="blob blob-6" />
          <div className="blob blob-7" />

          <div className="glass-card">
            <div>
              <div className="glass-logo">
                <span>🏛️</span>
                <span className="glass-logo-text">
                  Bank Saving<br />System
                </span>
              </div>

              <div className="glass-divider" />

              <p className="glass-subtitle">We Are</p>
              <h2 className="glass-title">
                Building Better<br />Banking Experience
              </h2>
              <p className="glass-desc">
                Manage customers, accounts, and transactions in one secure place.
              </p>
            </div>

            <p className="glass-footer">
              Secure • Reliable • Trusted
            </p>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="right-panel">

          <h1 className="right-title">Welcome Back!</h1>
          <p className="right-subtitle">
            Please login to your account
          </p>

          <span className="role-badge">
            Login as {role}
          </span>

          {/* INPUT */}
          <div className="space-y-5 mb-6">

            {/* NAME */}
            <div>
              <Label htmlFor="name" className="field-label">
                Name
              </Label>

              <div className="input-wrapper">
                <User size={16} className="text-muted-foreground shrink-0" />
                <Input
                  id="name"
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-transparent border-0 shadow-none focus-visible:ring-0 p-0 h-auto text-foreground placeholder:text-muted-foreground"
                />
              </div>
            </div>

            {/* ID / PASSWORD */}
            <div>
              <Label htmlFor="id" className="field-label">
                ID
              </Label>

              <div className="input-wrapper relative">
                <Lock size={16} className="text-muted-foreground shrink-0" />

                <Input
                  id="id"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your ID"
                  value={id}
                  onChange={(e) => setId(e.target.value)}
                  className="bg-transparent border-0 shadow-none focus-visible:ring-0 p-0 h-auto text-foreground placeholder:text-muted-foreground pr-8"
                />

                {/* TOGGLE EYE */}
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 text-muted-foreground hover:text-primary transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

          </div>

          {/* ERROR */}
          {error && (
            <div className="mb-4 px-4 py-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
              {error}
            </div>
          )}

          {/* LOGIN BUTTON */}
          <Button
            type="submit"
            disabled={loading || !name || !id}
            className="w-full btn-primary flex items-center justify-center gap-2 py-3 mb-4"
          >
            <Lock size={15} />
            {loading ? "Loading..." : "Login"}
          </Button>

          {/* DIVIDER */}
          <div className="divider">
            <div className="divider-line" />
            <span>Or</span>
            <div className="divider-line" />
          </div>

          {/* SWITCH ROLE */}
          {role === "admin" ? (
            <Button
              type="button"
              variant="outline"
              className="w-full gap-2 border-border text-foreground hover:bg-muted"
              onClick={() => router.push("/login/customer")}
            >
              <User size={15} /> Login as Customer
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              className="w-full gap-2 border-border text-foreground hover:bg-muted"
              onClick={() => router.push("/login/admin")}
            >
              <ShieldCheck size={15} /> Login as Admin
            </Button>
          )}

        </div>
      </div>
    </form>
  );
}