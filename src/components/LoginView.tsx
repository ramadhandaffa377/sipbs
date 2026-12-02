"use client";

import React, { useState } from "react";
import { Scale, ArrowRight, AlertCircle } from "lucide-react";
import { useSipbs } from "@/lib/sipbs-store";

export function LoginView() {
  const { login } = useSipbs();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = login(username, password);
    if (!res.ok) {
      setError(res.error ?? "Gagal masuk.");
    } else {
      setError(null);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <header className="bg-[#0F223D] text-white border-b-2 border-[#0284C7] px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#0284C7] flex items-center justify-center">
              <Scale className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight block leading-tight">
                SIPBS
              </span>
              <span className="text-xs text-[#BAE6FD]">
                Sistem Informasi Pengelolaan Bank Sampah
              </span>
            </div>
          </div>
          <span className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#173258] text-xs font-semibold text-[#E2E8F0]">
            Operasional Bank Sampah
          </span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <section className="w-full max-w-md bg-white border-2 border-[#CBD5E1] rounded-2xl p-6 sm:p-8 shadow-sm">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F223D] tracking-tight">
            Masuk ke SIPBS
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#475569]">
            Gunakan akun pengurus atau akun nasabah yang telah terdaftar.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-5 p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] flex items-start gap-3 text-sm font-semibold"
            >
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="username"
                className="block text-sm font-bold text-[#0F223D] mb-2"
              >
                Username
              </label>
              <input
                id="username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username"
                className="w-full h-12 px-4 rounded-xl border-2 border-[#CBD5E1] bg-white text-base text-[#0F223D] placeholder:text-[#64748B] focus:border-[#0284C7] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-bold text-[#0F223D] mb-2"
              >
                Kata Sandi
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                className="w-full h-12 px-4 rounded-xl border-2 border-[#CBD5E1] bg-white text-base text-[#0F223D] placeholder:text-[#64748B] focus:border-[#0284C7] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full h-12 rounded-xl bg-[#0F223D] hover:bg-[#173258] text-white font-bold text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Masuk</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
