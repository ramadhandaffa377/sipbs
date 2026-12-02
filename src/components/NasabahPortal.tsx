"use client";

import React, { useState } from "react";
import {
  Wallet,
  Banknote,
  History,
  CheckCircle2,
  XCircle,
  ArrowRight,
} from "lucide-react";
import { AppShell, NasabahTab } from "./AppShell";
import { useSipbs } from "@/lib/sipbs-store";
import { formatKg, formatRupiah } from "@/lib/sipbs-data";

export function NasabahPortal() {
  const [tab, setTab] = useState<NasabahTab>("saldo");
  const {
    session,
    nasabahList,
    setoranList,
    penarikanList,
    ajukanPenarikan,
    gantiPassword,
  } = useSipbs();

  const me =
    nasabahList.find((n) => n.id === session?.nasabahId) ?? nasabahList[0];
  const mySetoran = setoranList.filter((s) => s.nasabahId === me.id);
  const myPenarikan = penarikanList.filter((p) => p.nasabahId === me.id);

  const [jumlahTarik, setJumlahTarik] = useState("");
  const [riwayatFilter, setRiwayatFilter] = useState<
    "semua" | "setoran" | "penarikan"
  >("semua");
  const [oldPass, setOldPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [passMsg, setPassMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const totalBeratSaya = mySetoran.reduce(
    (sum, s) => sum + s.items.reduce((isum, it) => isum + it.beratKg, 0),
    0
  );

  function handleAjukan(e: React.FormEvent) {
    e.preventDefault();
    const res = ajukanPenarikan(me.id, Number(jumlahTarik));
    if (!res.ok) {
      setFeedback({ type: "err", text: res.error ?? "Pengajuan gagal." });
    } else {
      setJumlahTarik("");
      setFeedback({
        type: "ok",
        text: "Pengajuan penarikan berhasil dikirim! Silakan ambil uang tunai di pos Bank Sampah setelah disetujui pengurus.",
      });
    }
  }

  return (
    <AppShell activeTab={tab} onTabChange={setTab}>
      {tab === "saldo" && (
        <div className="space-y-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F223D]">
            Tabungan Sampah Saya
          </h1>

          {/* Enamel Balance Card */}
          <section className="bg-[#0F223D] text-white border-2 border-[#0284C7] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <p className="text-sm font-bold text-[#BAE6FD]">
                No. Rekening {me.noRekening} · {me.rtRw}
              </p>
              <p className="font-mono-tabular text-4xl sm:text-5xl font-bold mt-2">
                {formatRupiah(me.saldo)}
              </p>
              <p className="text-sm text-[#CBD5E1] mt-2">
                Total sampah disetor: <strong>{formatKg(totalBeratSaya)}</strong>
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => setTab("tarik")}
                className="min-h-[48px] px-5 py-3 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Banknote className="w-5 h-5" />
                <span>Ajukan Tarik Tunai</span>
              </button>
              <button
                type="button"
                onClick={() => setTab("riwayat")}
                className="min-h-[48px] px-5 py-3 rounded-xl bg-[#173258] hover:bg-[#1E4070] text-white font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <History className="w-5 h-5" />
                <span>Lihat Riwayat</span>
              </button>
            </div>
          </section>

          {/* Recent History Preview */}
          <section className="bg-white border-2 border-[#CBD5E1] rounded-2xl p-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <h2 className="text-lg font-extrabold text-[#0F223D]">
                Setoran Terakhir Anda
              </h2>
              <button
                type="button"
                onClick={() => setTab("riwayat")}
                className="text-sm font-bold text-[#0284C7] flex items-center gap-1 cursor-pointer"
              >
                <span>Semua Riwayat</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            {mySetoran.length === 0 ? (
              <p className="py-8 text-center text-[#475569]">
                Belum ada riwayat setoran tercatat.
              </p>
            ) : (
              <div className="divide-y divide-[#E2E8F0]">
                {mySetoran.slice(0, 3).map((s) => (
                  <div
                    key={s.id}
                    className="py-4 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-bold text-[#0F223D]">
                        {s.items
                          .map(
                            (it) =>
                              `${it.namaSampah} (${formatKg(it.beratKg)})`
                          )
                          .join(", ")}
                      </p>
                      <p className="text-xs text-[#475569]">
                        {s.tanggal} · Petugas: {s.petugasNama}
                      </p>
                    </div>
                    <span className="font-mono-tabular font-bold text-[#15803D] text-base sm:text-lg shrink-0">
                      + {formatRupiah(s.totalNilai)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {tab === "riwayat" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F223D]">
              Riwayat Setoran &amp; Penarikan
            </h1>
            <div className="inline-flex rounded-xl bg-[#E2E8F0] p-1 gap-1 self-start">
              {(["semua", "setoran", "penarikan"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setRiwayatFilter(f)}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-bold capitalize cursor-pointer ${
                    riwayatFilter === f
                      ? "bg-[#0F223D] text-white"
                      : "text-[#334155]"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div
            className={`grid grid-cols-1 ${
              riwayatFilter === "semua" ? "lg:grid-cols-2" : ""
            } gap-6`}
          >
            {riwayatFilter !== "penarikan" && (
              <section className="bg-white border-2 border-[#CBD5E1] rounded-2xl p-6 space-y-3">
              <h2 className="text-lg font-extrabold text-[#0F223D] pb-2 border-b border-[#E2E8F0]">
                Riwayat Setoran ({mySetoran.length})
              </h2>
              {mySetoran.length === 0 ? (
                <p className="py-6 text-sm text-[#475569]">
                  Belum ada setoran.
                </p>
              ) : (
                <div className="divide-y divide-[#E2E8F0]">
                  {mySetoran.map((s) => (
                    <div key={s.id} className="py-3.5 space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-mono-tabular text-[#475569]">
                          {s.tanggal}
                        </span>
                        <span
                          className={`font-mono-tabular font-bold ${
                            s.isReversal ? "text-[#B91C1C]" : "text-[#15803D]"
                          }`}
                        >
                          {s.totalNilai >= 0
                            ? `+ ${formatRupiah(s.totalNilai)}`
                            : formatRupiah(s.totalNilai)}
                        </span>
                      </div>
                      {s.items.map((it, i) => (
                        <p key={i} className="text-sm text-[#0F223D]">
                          <strong>{it.namaSampah}</strong> ·{" "}
                          {formatKg(it.beratKg)} × {formatRupiah(it.hargaSatuan)}
                        </p>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </section>
            )}

            {riwayatFilter !== "setoran" && (
            <section className="bg-white border-2 border-[#CBD5E1] rounded-2xl p-6 space-y-3">
              <h2 className="text-lg font-extrabold text-[#0F223D] pb-2 border-b border-[#E2E8F0]">
                Riwayat Penarikan ({myPenarikan.length})
              </h2>
              {myPenarikan.length === 0 ? (
                <p className="py-6 text-sm text-[#475569]">
                  Belum ada pengajuan penarikan.
                </p>
              ) : (
                <div className="divide-y divide-[#E2E8F0]">
                  {myPenarikan.map((p) => (
                    <div
                      key={p.id}
                      className="py-3.5 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-mono-tabular font-bold text-[#0F223D]">
                          {formatRupiah(p.jumlah)}
                        </p>
                        <p className="text-xs text-[#475569]">{p.tanggal}</p>
                        {p.alasanPenolakan && (
                          <p className="text-xs text-[#B91C1C]">
                            Alasan: {p.alasanPenolakan}
                          </p>
                        )}
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                          p.status === "Diajukan"
                            ? "bg-[#FEF3C7] text-[#92400E]"
                            : p.status === "Disetujui"
                            ? "bg-[#DCFCE7] text-[#166534]"
                            : "bg-[#FEE2E2] text-[#991B1B]"
                        }`}
                      >
                        {p.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
            )}
          </div>
        </div>
      )}

      {tab === "tarik" && (
        <div className="max-w-xl space-y-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F223D]">
            Ajukan Penarikan Saldo Tunai
          </h1>

          {feedback && (
            <div
              role="status"
              className={`p-4 rounded-xl border-2 flex items-start gap-3 text-sm font-bold ${
                feedback.type === "ok"
                  ? "bg-[#F0FDF4] border-[#16A34A] text-[#166534]"
                  : "bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]"
              }`}
            >
              {feedback.type === "ok" ? (
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 shrink-0 mt-0.5" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          <form
            onSubmit={handleAjukan}
            className="bg-white border-2 border-[#CBD5E1] rounded-2xl p-6 space-y-5"
          >
            <div className="p-4 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0F223D]">
                <Wallet className="w-5 h-5 text-[#0284C7]" />
                <span>Saldo Aktif Tersedia</span>
              </div>
              <span className="font-mono-tabular text-xl font-bold text-[#0F223D]">
                {formatRupiah(me.saldo)}
              </span>
            </div>

            <div>
              <label
                htmlFor="jumlahTarik"
                className="block text-sm font-bold text-[#0F223D] mb-2"
              >
                Jumlah yang Ingin Ditarik (Rp)
              </label>
              <input
                id="jumlahTarik"
                type="number"
                value={jumlahTarik}
                onChange={(e) => setJumlahTarik(e.target.value)}
                placeholder="Contoh: 50000"
                className="w-full h-12 px-4 rounded-xl border-2 border-[#CBD5E1] font-mono-tabular text-lg font-bold text-[#0F223D]"
              />
              <p className="text-xs text-[#475569] mt-1.5">
                Tanpa saldo minimum. Penarikan diserahkan tunai di pos Bank
                Sampah setelah disetujui pengurus.
              </p>
            </div>

            <button
              type="submit"
              className="w-full min-h-[50px] rounded-xl bg-[#0F223D] hover:bg-[#173258] text-white font-bold text-base cursor-pointer"
            >
              Kirim Pengajuan Penarikan
            </button>
          </form>
        </div>
      )}

      {tab === "profil" && (
        <div className="max-w-xl space-y-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F223D]">
            Profil Nasabah
          </h1>
          <div className="bg-white border-2 border-[#CBD5E1] rounded-2xl p-6 space-y-4">
            <div className="flex justify-between py-2 border-b border-[#E2E8F0]">
              <span className="text-sm text-[#475569]">No. Rekening</span>
              <span className="font-mono-tabular font-bold text-[#0F223D]">
                {me.noRekening}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-[#E2E8F0]">
              <span className="text-sm text-[#475569]">Nama Lengkap</span>
              <span className="font-bold text-[#0F223D]">{me.nama}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-[#E2E8F0]">
              <span className="text-sm text-[#475569]">Wilayah</span>
              <span className="font-bold text-[#0F223D]">{me.rtRw}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-[#E2E8F0]">
              <span className="text-sm text-[#475569]">Alamat</span>
              <span className="font-bold text-[#0F223D]">{me.alamat}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-sm text-[#475569]">Status Keaktifan</span>
              <span className="px-3 py-0.5 rounded-full text-xs font-extrabold bg-[#DCFCE7] text-[#166534]">
                {me.status}
              </span>
            </div>
          </div>

          {/* Ganti Kata Sandi (FR-1.7) */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const res = gantiPassword(oldPass, newPass);
              if (!res.ok) {
                setPassMsg({
                  type: "err",
                  text: res.error ?? "Gagal mengganti kata sandi.",
                });
              } else {
                setOldPass("");
                setNewPass("");
                setPassMsg({
                  type: "ok",
                  text: "Kata sandi berhasil diperbarui.",
                });
              }
            }}
            className="bg-white border-2 border-[#CBD5E1] rounded-2xl p-6 space-y-4"
          >
            <h2 className="text-lg font-extrabold text-[#0F223D]">
              Ganti Kata Sandi
            </h2>
            {passMsg && (
              <div
                role="status"
                className={`p-3 rounded-xl text-sm font-bold ${
                  passMsg.type === "ok"
                    ? "bg-[#F0FDF4] text-[#166534]"
                    : "bg-[#FEF2F2] text-[#991B1B]"
                }`}
              >
                {passMsg.text}
              </div>
            )}
            <div>
              <label className="block text-sm font-bold mb-1">
                Kata Sandi Lama
              </label>
              <input
                type="password"
                value={oldPass}
                onChange={(e) => setOldPass(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border-2 border-[#CBD5E1]"
              />
            </div>
            <div>
              <label className="block text-sm font-bold mb-1">
                Kata Sandi Baru (min. 6 karakter)
              </label>
              <input
                type="password"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border-2 border-[#CBD5E1]"
              />
            </div>
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-xl bg-[#0F223D] hover:bg-[#173258] text-white font-bold cursor-pointer"
            >
              Simpan Kata Sandi Baru
            </button>
          </form>
        </div>
      )}
    </AppShell>
  );
}
