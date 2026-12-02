"use client";

import React, { useMemo, useState } from "react";
import {
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RotateCcw,
  Trash2,
  ArrowUpRight,
  ArrowDownLeft,
  Printer,
  Edit3,
  Download,
  KeyRound,
  Truck,
} from "lucide-react";
import { AppShell, AdminTab } from "./AppShell";
import { useSipbs } from "@/lib/sipbs-store";
import {
  downloadCsv,
  formatKg,
  formatRupiah,
  KATEGORI_STYLE,
  KategoriSampah,
  SetoranItem,
} from "@/lib/sipbs-data";

export function AdminPortal() {
  const [tab, setTab] = useState<AdminTab>("dashboard");
  const [transaksiSub, setTransaksiSub] = useState<
    "setoran" | "penarikan" | "pengepul"
  >("setoran");

  return (
    <AppShell activeTab={tab} onTabChange={setTab}>
      {tab === "dashboard" && (
        <AdminDashboard
          onGoSetoran={() => {
            setTransaksiSub("setoran");
            setTab("transaksi");
          }}
          onGoPenarikan={() => {
            setTransaksiSub("penarikan");
            setTab("transaksi");
          }}
        />
      )}
      {tab === "master" && <AdminDataMaster />}
      {tab === "transaksi" && (
        <AdminTransaksi
          initialSub={transaksiSub}
          onSubChange={setTransaksiSub}
        />
      )}
      {tab === "laporan" && <AdminLaporan />}
    </AppShell>
  );
}

function AdminDashboard({
  onGoSetoran,
  onGoPenarikan,
}: {
  onGoSetoran: () => void;
  onGoPenarikan: () => void;
}) {
  const { nasabahList, setoranList, penarikanList } = useSipbs();

  const totalSaldoWarga = useMemo(
    () => nasabahList.reduce((sum, n) => sum + n.saldo, 0),
    [nasabahList]
  );
  const nasabahAktif = useMemo(
    () => nasabahList.filter((n) => n.status === "Aktif").length,
    [nasabahList]
  );
  const pendingPenarikan = useMemo(
    () => penarikanList.filter((p) => p.status === "Diajukan"),
    [penarikanList]
  );

  // Compute weight per category
  const { weightByCategory, totalBerat } = useMemo(() => {
    const map: Record<KategoriSampah, number> = {
      Plastik: 0,
      Kertas: 0,
      Logam: 0,
      Kaca: 0,
    };
    let total = 0;
    for (const s of setoranList) {
      for (const it of s.items) {
        map[it.kategori] += it.beratKg;
        total += it.beratKg;
      }
    }
    return { weightByCategory: map, totalBerat: total };
  }, [setoranList]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F223D] tracking-tight">
            Dashboard Operasional Bank Sampah
          </h1>
          <p className="text-sm sm:text-base text-[#475569] mt-1">
            Ringkasan berat sampah terkumpul, kewajiban saldo warga, dan antrean
            penarikan tunai.
          </p>
        </div>
        <button
          type="button"
          onClick={onGoSetoran}
          className="min-h-[48px] px-5 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-base flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-5 h-5" />
          <span>Catat Setoran Baru</span>
        </button>
      </div>

      {/* Pending Withdrawal Alert */}
      {pendingPenarikan.length > 0 && (
        <div className="p-4 rounded-2xl bg-[#FFFBEB] border-2 border-[#F59E0B] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-[#B45309] shrink-0 mt-0.5 sm:mt-0" />
            <div>
              <p className="font-bold text-[#0F223D]">
                {pendingPenarikan.length} Pengajuan Penarikan Menunggu
                Persetujuan Tunai
              </p>
              <p className="text-sm text-[#78350F]">
                Periksa pengajuan dari warga sebelum menyerahkan uang tunai.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onGoPenarikan}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-white font-bold text-sm shrink-0 cursor-pointer"
          >
            Proses Penarikan
          </button>
        </div>
      )}

      {/* 4 Corridor KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border-2 border-[#CBD5E1] rounded-2xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-[#DCFCE7] text-[#166534]">
              PLASTIK
            </span>
            <span className="text-xs font-semibold text-[#475569]">
              Terkumpul
            </span>
          </div>
          <div className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#0F223D]">
            {formatKg(weightByCategory.Plastik)}
          </div>
        </div>

        <div className="bg-white border-2 border-[#CBD5E1] rounded-2xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-[#FEF3C7] text-[#92400E]">
              KERTAS &amp; KARDUS
            </span>
            <span className="text-xs font-semibold text-[#475569]">
              Terkumpul
            </span>
          </div>
          <div className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#0F223D]">
            {formatKg(weightByCategory.Kertas)}
          </div>
        </div>

        <div className="bg-white border-2 border-[#CBD5E1] rounded-2xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-[#E0E7FF] text-[#3730A3]">
              LOGAM &amp; KACA
            </span>
            <span className="text-xs font-semibold text-[#475569]">
              Total: {formatKg(totalBerat)}
            </span>
          </div>
          <div className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#0F223D]">
            {formatKg(weightByCategory.Logam + weightByCategory.Kaca)}
          </div>
        </div>

        <div className="bg-[#0F223D] text-white border-2 border-[#0284C7] rounded-2xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-[#0284C7] text-white">
              KEWAJIBAN SALDO
            </span>
            <span className="text-xs font-semibold text-[#BAE6FD]">
              {nasabahAktif} Nasabah Aktif
            </span>
          </div>
          <div className="font-mono-tabular text-2xl sm:text-3xl font-bold text-white">
            {formatRupiah(totalSaldoWarga)}
          </div>
        </div>
      </section>

      {/* Bar Chart + Activity Corridor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 bg-white border-2 border-[#CBD5E1] rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E2E8F0]">
            <h2 className="text-lg sm:text-xl font-extrabold text-[#0F223D]">
              Grafik Bar Volume Sampah
            </h2>
            <span className="text-xs font-bold text-[#475569]">
              Total {formatKg(totalBerat)}
            </span>
          </div>
          {(() => {
            const bars: {
              kat: KategoriSampah;
              kg: number;
              color: string;
            }[] = [
              { kat: "Plastik", kg: weightByCategory.Plastik, color: "#16A34A" },
              { kat: "Kertas", kg: weightByCategory.Kertas, color: "#D97706" },
              { kat: "Logam", kg: weightByCategory.Logam, color: "#4F46E5" },
              { kat: "Kaca", kg: weightByCategory.Kaca, color: "#0284C7" },
            ];
            const maxBar = Math.max(1, ...bars.map((b) => b.kg));
            return (
              <div className="pt-6 pb-2 flex items-end justify-between gap-4 h-64">
                {bars.map((b) => {
                  const pct = Math.max(8, Math.round((b.kg / maxBar) * 100));
                  return (
                    <div
                      key={b.kat}
                      className="flex-1 h-full flex flex-col items-center justify-end gap-2"
                    >
                      <span className="font-mono-tabular text-xs font-bold text-[#0F223D]">
                        {formatKg(b.kg)}
                      </span>
                      <div className="w-full max-w-[56px] flex-1 flex items-end bg-[#F1F5F9] rounded-xl overflow-hidden p-1">
                        <div
                          className="w-full rounded-lg transition-all"
                          style={{
                            height: `${pct}%`,
                            backgroundColor: b.color,
                          }}
                        />
                      </div>
                      <span className="text-xs font-extrabold text-[#334155]">
                        {b.kat}
                      </span>
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </section>

        <section className="lg:col-span-7 bg-white border-2 border-[#CBD5E1] rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
            <h2 className="text-lg sm:text-xl font-extrabold text-[#0F223D]">
              Koridor Aktivitas Transaksi Terbaru
            </h2>
            <span className="text-xs font-bold text-[#475569]">
              {setoranList.length} Setoran · {penarikanList.length} Penarikan
            </span>
          </div>

          <div className="divide-y divide-[#E2E8F0]">
            {setoranList.slice(0, 5).map((s) => (
              <div
                key={s.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="flex items-start sm:items-center gap-3">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-extrabold shrink-0 ${
                      s.isReversal
                        ? "bg-[#FEE2E2] text-[#991B1B]"
                        : "bg-[#DCFCE7] text-[#166534]"
                    }`}
                  >
                    {s.isReversal ? "REVERSAL" : "SETORAN"}
                  </span>
                  <div>
                    <p className="font-bold text-[#0F223D]">
                      {s.nasabahNama}{" "}
                      <span className="font-normal text-sm text-[#475569]">
                        ({s.rtRw})
                      </span>
                    </p>
                    <p className="text-sm text-[#475569]">
                      {s.items
                        .map(
                          (it) => `${it.namaSampah} (${formatKg(it.beratKg)})`
                        )
                        .join(", ")}{" "}
                      · {s.tanggal}
                    </p>
                  </div>
                </div>
                <div
                  className={`font-mono-tabular text-base sm:text-lg font-bold ${
                    s.isReversal ? "text-[#B91C1C]" : "text-[#15803D]"
                  }`}
                >
                  {s.totalNilai >= 0
                    ? `+ ${formatRupiah(s.totalNilai)}`
                    : formatRupiah(s.totalNilai)}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function AdminDataMaster() {
  const {
    session,
    adminList,
    nasabahList,
    jenisSampahList,
    riwayatHargaList,
    tambahAdmin,
    ubahAdmin,
    toggleStatusAdmin,
    tambahNasabah,
    ubahNasabah,
    resetPasswordNasabah,
    toggleStatusNasabah,
    updateHargaSampah,
    toggleJenisSampahActive,
    tambahJenisSampah,
  } = useSipbs();
  const [sub, setSub] = useState<"nasabah" | "sampah" | "admin">("nasabah");
  const [search, setSearch] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  // Add/Edit Nasabah form state
  const [showAddNasabah, setShowAddNasabah] = useState(false);
  const [editingNasabahId, setEditingNasabahId] = useState<string | null>(null);
  const [nama, setNama] = useState("");
  const [alamat, setAlamat] = useState("");
  const [rtRw, setRtRw] = useState("Kel. Sukamaju");
  const [telepon, setTelepon] = useState("");

  // Edit Harga state
  const [editingHargaId, setEditingHargaId] = useState<string | null>(null);
  const [hargaInput, setHargaInput] = useState("");

  // Add Jenis Sampah state
  const [showAddSampah, setShowAddSampah] = useState(false);
  const [namaSampah, setNamaSampah] = useState("");
  const [kategoriSampah, setKategoriSampah] =
    useState<KategoriSampah>("Plastik");
  const [hargaBaru, setHargaBaru] = useState("");

  // Add/Edit Admin state
  const [showAddAdmin, setShowAddAdmin] = useState(false);
  const [editingAdminId, setEditingAdminId] = useState<string | null>(null);
  const [admUsername, setAdmUsername] = useState("");
  const [admNama, setAdmNama] = useState("");
  const [admJabatan, setAdmJabatan] = useState("");
  const [admTelepon, setAdmTelepon] = useState("");

  const filteredNasabah = nasabahList.filter(
    (n) =>
      n.nama.toLowerCase().includes(search.toLowerCase()) ||
      n.noRekening.toLowerCase().includes(search.toLowerCase())
  );

  function handleTambahNasabah(e: React.FormEvent) {
    e.preventDefault();
    if (!nama.trim() || !alamat.trim()) {
      setFeedback({ type: "err", text: "Nama dan alamat nasabah wajib diisi." });
      return;
    }
    if (editingNasabahId) {
      ubahNasabah(editingNasabahId, { nama, alamat, rtRw, telepon });
      setFeedback({
        type: "ok",
        text: `Data nasabah ${nama} berhasil diperbarui.`,
      });
    } else {
      const created = tambahNasabah({ nama, alamat, rtRw, telepon });
      setFeedback({
        type: "ok",
        text: `Nasabah ${created.nama} terdaftar dengan No. Rekening ${created.noRekening}.`,
      });
    }
    setEditingNasabahId(null);
    setNama("");
    setAlamat("");
    setTelepon("");
    setShowAddNasabah(false);
  }

  function handleToggleStatus(id: string) {
    const res = toggleStatusNasabah(id);
    if (!res.ok) {
      setFeedback({ type: "err", text: res.error ?? "Gagal mengubah status." });
    } else {
      setFeedback({ type: "ok", text: "Status nasabah berhasil diperbarui." });
    }
  }

  function handleTambahSampah(e: React.FormEvent) {
    e.preventDefault();
    const num = Number(hargaBaru);
    if (!namaSampah.trim() || !Number.isFinite(num) || num <= 0) {
      setFeedback({
        type: "err",
        text: "Nama jenis sampah dan harga per kg (> 0) wajib diisi.",
      });
      return;
    }
    tambahJenisSampah({
      nama: namaSampah,
      kategori: kategoriSampah,
      hargaPerKg: num,
    });
    setNamaSampah("");
    setHargaBaru("");
    setShowAddSampah(false);
    setFeedback({
      type: "ok",
      text: "Jenis sampah baru berhasil ditambahkan.",
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F223D]">
          Data Master Bank Sampah
        </h1>
        <div className="inline-flex rounded-xl bg-[#E2E8F0] p-1 gap-1 self-start">
          <button
            type="button"
            onClick={() => {
              setSub("nasabah");
              setFeedback(null);
            }}
            className={`min-h-[44px] px-4 py-2 rounded-lg text-sm font-bold cursor-pointer ${
              sub === "nasabah"
                ? "bg-[#0F223D] text-white"
                : "text-[#334155] hover:text-[#0F223D]"
            }`}
          >
            Nasabah ({nasabahList.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setSub("sampah");
              setFeedback(null);
            }}
            className={`min-h-[44px] px-4 py-2 rounded-lg text-sm font-bold cursor-pointer ${
              sub === "sampah"
                ? "bg-[#0F223D] text-white"
                : "text-[#334155] hover:text-[#0F223D]"
            }`}
          >
            Jenis &amp; Harga Sampah ({jenisSampahList.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setSub("admin");
              setFeedback(null);
            }}
            className={`min-h-[44px] px-4 py-2 rounded-lg text-sm font-bold cursor-pointer ${
              sub === "admin"
                ? "bg-[#0F223D] text-white"
                : "text-[#334155] hover:text-[#0F223D]"
            }`}
          >
            Admin / Pengurus ({adminList.length})
          </button>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className={`p-4 rounded-xl border-2 flex items-center gap-3 text-sm font-bold ${
            feedback.type === "ok"
              ? "bg-[#F0FDF4] border-[#16A34A] text-[#166534]"
              : "bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]"
          }`}
        >
          {feedback.type === "ok" ? (
            <CheckCircle2 className="w-5 h-5 shrink-0" />
          ) : (
            <XCircle className="w-5 h-5 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {sub === "nasabah" ? (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-5 h-5 text-[#64748B] absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama atau no. rekening (mis. BS-0042)..."
                className="w-full h-12 pl-11 pr-4 rounded-xl border-2 border-[#CBD5E1] bg-white text-base text-[#0F223D]"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowAddNasabah(!showAddNasabah)}
              className="min-h-[48px] px-5 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-5 h-5" />
              <span>Tambah Nasabah</span>
            </button>
          </div>

          {showAddNasabah && (
            <form
              onSubmit={handleTambahNasabah}
              className="bg-white border-2 border-[#0284C7] rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <div>
                <label className="block text-sm font-bold mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Contoh: Ibu Kartini"
                  className="w-full h-11 px-3 rounded-lg border-2 border-[#CBD5E1]"
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">RT / RW</label>
                <input
                  type="text"
                  value={rtRw}
                  onChange={(e) => setRtRw(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg border-2 border-[#CBD5E1]"
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">Alamat</label>
                <input
                  type="text"
                  value={alamat}
                  onChange={(e) => setAlamat(e.target.value)}
                  placeholder="Jl. Mawar No. 8"
                  className="w-full h-11 px-3 rounded-lg border-2 border-[#CBD5E1]"
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">
                  Nomor Telepon
                </label>
                <input
                  type="text"
                  value={telepon}
                  onChange={(e) => setTelepon(e.target.value)}
                  placeholder="0812-xxxx-xxxx"
                  className="w-full h-11 px-3 rounded-lg border-2 border-[#CBD5E1]"
                />
              </div>
              <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddNasabah(false)}
                  className="min-h-[44px] px-4 rounded-lg border-2 border-[#CBD5E1] font-bold text-[#334155] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-lg bg-[#15803D] text-white font-bold cursor-pointer"
                >
                  Simpan Nasabah
                </button>
              </div>
            </form>
          )}

          <div className="bg-white border-2 border-[#CBD5E1] rounded-2xl overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="bg-[#F1F5F9] border-b-2 border-[#CBD5E1] text-xs font-extrabold text-[#334155] uppercase">
                  <th className="py-3.5 px-4">No. Rekening</th>
                  <th className="py-3.5 px-4">Nama &amp; Alamat</th>
                  <th className="py-3.5 px-4">Saldo Aktif</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-sm">
                {filteredNasabah.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-8 text-center text-[#475569] font-medium"
                    >
                      Tidak ada nasabah yang cocok dengan pencarian &ldquo;
                      {search}&rdquo;.
                    </td>
                  </tr>
                ) : (
                  filteredNasabah.map((n) => (
                    <tr key={n.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-4 px-4 font-mono-tabular font-bold text-[#0F223D]">
                        {n.noRekening}
                      </td>
                      <td className="py-4 px-4">
                        <p className="font-bold text-[#0F223D]">{n.nama}</p>
                        <p className="text-xs text-[#475569]">
                          {n.alamat} · {n.rtRw} · {n.telepon}
                        </p>
                      </td>
                      <td className="py-4 px-4 font-mono-tabular font-bold text-[#0F223D]">
                        {formatRupiah(n.saldo)}
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                            n.status === "Aktif"
                              ? "bg-[#DCFCE7] text-[#166534]"
                              : "bg-[#E2E8F0] text-[#475569]"
                          }`}
                        >
                          {n.status}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingNasabahId(n.id);
                              setNama(n.nama);
                              setAlamat(n.alamat);
                              setRtRw(n.rtRw);
                              setTelepon(n.telepon);
                              setShowAddNasabah(true);
                            }}
                            className="min-h-[38px] px-3 py-1.5 rounded-lg border-2 border-[#CBD5E1] hover:border-[#0284C7] text-xs font-bold text-[#0F223D] cursor-pointer"
                          >
                            Ubah
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const msg = resetPasswordNasabah(n.id);
                              setFeedback({ type: "ok", text: msg });
                            }}
                            title="Reset kata sandi ke default"
                            className="min-h-[38px] px-2.5 py-1.5 rounded-lg border-2 border-[#CBD5E1] hover:border-[#0F223D] text-xs font-bold text-[#0F223D] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                            <span>Reset</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(n.id)}
                            className="min-h-[38px] px-3 py-1.5 rounded-lg border-2 border-[#CBD5E1] hover:border-[#0F223D] text-xs font-bold text-[#0F223D] cursor-pointer"
                          >
                            {n.status === "Aktif" ? "Nonaktifkan" : "Aktifkan"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : sub === "sampah" ? (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-[#475569]">
              Perubahan harga per kg hanya berlaku untuk transaksi setoran
              berikutnya; transaksi lama tetap memakai harga historis.
            </p>
            <button
              type="button"
              onClick={() => setShowAddSampah(!showAddSampah)}
              className="min-h-[48px] px-5 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold flex items-center justify-center gap-2 shrink-0 cursor-pointer"
            >
              <Plus className="w-5 h-5" />
              <span>Tambah Jenis Sampah</span>
            </button>
          </div>

          {showAddSampah && (
            <form
              onSubmit={handleTambahSampah}
              className="bg-white border-2 border-[#0284C7] rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-4"
            >
              <div>
                <label className="block text-sm font-bold mb-1">
                  Nama Jenis Sampah
                </label>
                <input
                  type="text"
                  value={namaSampah}
                  onChange={(e) => setNamaSampah(e.target.value)}
                  placeholder="Contoh: Gelas Plastik PP"
                  className="w-full h-11 px-3 rounded-lg border-2 border-[#CBD5E1]"
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">Kategori</label>
                <select
                  value={kategoriSampah}
                  onChange={(e) =>
                    setKategoriSampah(e.target.value as KategoriSampah)
                  }
                  className="w-full h-11 px-3 rounded-lg border-2 border-[#CBD5E1] bg-white"
                >
                  <option value="Plastik">Plastik</option>
                  <option value="Kertas">Kertas</option>
                  <option value="Logam">Logam</option>
                  <option value="Kaca">Kaca</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">
                  Harga per kg (Rp)
                </label>
                <input
                  type="number"
                  value={hargaBaru}
                  onChange={(e) => setHargaBaru(e.target.value)}
                  placeholder="3000"
                  className="w-full h-11 px-3 rounded-lg border-2 border-[#CBD5E1] font-mono-tabular"
                />
              </div>
              <div className="sm:col-span-3 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddSampah(false)}
                  className="min-h-[44px] px-4 rounded-lg border-2 border-[#CBD5E1] font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-lg bg-[#15803D] text-white font-bold cursor-pointer"
                >
                  Simpan Jenis Sampah
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {jenisSampahList.map((j) => {
              const style = KATEGORI_STYLE[j.kategori];
              const isEditing = editingHargaId === j.id;
              return (
                <div
                  key={j.id}
                  className="bg-white border-2 border-[#CBD5E1] rounded-2xl p-5 flex items-center justify-between gap-4"
                >
                  <div>
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-extrabold ${style.badgeBg} ${style.badgeText} mb-2`}
                    >
                      {j.kategori.toUpperCase()}
                    </span>
                    <h3 className="font-bold text-base text-[#0F223D]">
                      {j.nama}
                    </h3>
                    {!isEditing ? (
                      <p className="font-mono-tabular text-xl font-bold text-[#15803D] mt-1">
                        {formatRupiah(j.hargaPerKg)}{" "}
                        <span className="text-xs font-sans font-semibold text-[#475569]">
                          / kg
                        </span>
                      </p>
                    ) : (
                      <div className="flex items-center gap-2 mt-2">
                        <input
                          type="number"
                          value={hargaInput}
                          onChange={(e) => setHargaInput(e.target.value)}
                          className="w-32 h-10 px-3 rounded-lg border-2 border-[#0284C7] font-mono-tabular font-bold"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            updateHargaSampah(j.id, Number(hargaInput));
                            setEditingHargaId(null);
                            setFeedback({
                              type: "ok",
                              text: `Harga ${j.nama} diperbarui.`,
                            });
                          }}
                          className="h-10 px-3 rounded-lg bg-[#15803D] text-white text-xs font-bold cursor-pointer"
                        >
                          Simpan
                        </button>
                      </div>
                    )}
                  </div>
                  {!isEditing && (
                    <div className="flex flex-col gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingHargaId(j.id);
                          setHargaInput(String(j.hargaPerKg));
                        }}
                        className="min-h-[40px] px-3.5 py-2 rounded-xl border-2 border-[#CBD5E1] hover:border-[#0F223D] text-sm font-bold text-[#0F223D] flex items-center gap-1.5 cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                        <span>Ubah Harga</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          toggleJenisSampahActive(j.id);
                          setFeedback({
                            type: "ok",
                            text: `${j.nama} sekarang ${
                              j.isActive ? "Dinonaktifkan" : "Diaktifkan"
                            }.`,
                          });
                        }}
                        className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold border-2 cursor-pointer ${
                          j.isActive
                            ? "border-[#CBD5E1] text-[#475569] hover:border-[#DC2626] hover:text-[#B91C1C]"
                            : "border-[#16A34A] text-[#166534] bg-[#F0FDF4]"
                        }`}
                      >
                        {j.isActive ? "Nonaktifkan" : "Aktifkan"}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Riwayat Perubahan Harga (FR-3.4) */}
          <div className="bg-white border-2 border-[#CBD5E1] rounded-2xl p-5 space-y-3">
            <h2 className="text-lg font-extrabold text-[#0F223D]">
              Riwayat Perubahan Harga
            </h2>
            <div className="divide-y divide-[#E2E8F0] text-sm">
              {riwayatHargaList.map((rh) => (
                <div
                  key={rh.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-bold text-[#0F223D]">{rh.namaSampah}</p>
                    <p className="text-xs text-[#475569]">
                      {rh.tanggal} · Diubah oleh {rh.diubahOleh}
                    </p>
                  </div>
                  <div className="font-mono-tabular font-bold text-[#0F223D]">
                    <span className="text-[#64748B] line-through mr-2">
                      {formatRupiah(rh.hargaLama)}
                    </span>
                    <span className="text-[#15803D]">
                      {formatRupiah(rh.hargaBaru)}/kg
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-[#475569]">
              Daftar akun pengurus yang dapat login ke panel Admin (kata sandi
              awal: <strong className="text-[#0F223D]">admin123</strong>).
            </p>
            <button
              type="button"
              onClick={() => {
                setEditingAdminId(null);
                setAdmUsername("");
                setAdmNama("");
                setAdmJabatan("");
                setAdmTelepon("");
                setShowAddAdmin(!showAddAdmin);
              }}
              className="min-h-[48px] px-5 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold flex items-center justify-center gap-2 shrink-0 cursor-pointer"
            >
              <Plus className="w-5 h-5" />
              <span>Tambah Pengurus</span>
            </button>
          </div>

          {showAddAdmin && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (editingAdminId) {
                  ubahAdmin(editingAdminId, {
                    nama: admNama,
                    jabatan: admJabatan,
                    telepon: admTelepon,
                  });
                  setFeedback({
                    type: "ok",
                    text: `Data pengurus ${admNama} diperbarui.`,
                  });
                } else {
                  const res = tambahAdmin({
                    username: admUsername,
                    nama: admNama,
                    jabatan: admJabatan,
                    telepon: admTelepon,
                  });
                  if (!res.ok) {
                    setFeedback({
                      type: "err",
                      text: res.error ?? "Gagal menambah pengurus.",
                    });
                    return;
                  }
                  setFeedback({
                    type: "ok",
                    text: `Pengurus ${admNama} ditambahkan (username: ${admUsername}).`,
                  });
                }
                setShowAddAdmin(false);
                setEditingAdminId(null);
              }}
              className="bg-white border-2 border-[#0284C7] rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              {!editingAdminId && (
                <div>
                  <label className="block text-sm font-bold mb-1">
                    Username Login
                  </label>
                  <input
                    type="text"
                    value={admUsername}
                    onChange={(e) => setAdmUsername(e.target.value)}
                    placeholder="Contoh: budi"
                    className="w-full h-11 px-3 rounded-lg border-2 border-[#CBD5E1]"
                  />
                </div>
              )}
              <div>
                <label className="block text-sm font-bold mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={admNama}
                  onChange={(e) => setAdmNama(e.target.value)}
                  placeholder="Contoh: Bpk. Budi Santoso"
                  className="w-full h-11 px-3 rounded-lg border-2 border-[#CBD5E1]"
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">Jabatan</label>
                <input
                  type="text"
                  value={admJabatan}
                  onChange={(e) => setAdmJabatan(e.target.value)}
                  placeholder="Contoh: Petugas Timbang"
                  className="w-full h-11 px-3 rounded-lg border-2 border-[#CBD5E1]"
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">
                  Nomor Telepon
                </label>
                <input
                  type="text"
                  value={admTelepon}
                  onChange={(e) => setAdmTelepon(e.target.value)}
                  placeholder="0812-xxxx-xxxx"
                  className="w-full h-11 px-3 rounded-lg border-2 border-[#CBD5E1]"
                />
              </div>
              <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddAdmin(false)}
                  className="min-h-[44px] px-4 rounded-lg border-2 border-[#CBD5E1] font-bold text-[#334155] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-lg bg-[#15803D] text-white font-bold cursor-pointer"
                >
                  Simpan Pengurus
                </button>
              </div>
            </form>
          )}

          <div className="bg-white border-2 border-[#CBD5E1] rounded-2xl overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="bg-[#F1F5F9] border-b-2 border-[#CBD5E1] text-xs font-extrabold text-[#334155] uppercase">
                  <th className="py-3.5 px-4">Username</th>
                  <th className="py-3.5 px-4">Nama &amp; Jabatan</th>
                  <th className="py-3.5 px-4">Telepon</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-sm">
                {adminList.map((a) => (
                  <tr key={a.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-4 px-4 font-mono-tabular font-bold text-[#0F223D]">
                      {a.username}
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-bold text-[#0F223D]">
                        {a.nama}
                        {session?.adminId === a.id && (
                          <span className="ml-2 px-2 py-0.5 rounded-full text-[11px] bg-[#E0F2FE] text-[#075985]">
                            Sedang Login
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-[#475569]">{a.jabatan}</p>
                    </td>
                    <td className="py-4 px-4 text-[#334155]">{a.telepon}</td>
                    <td className="py-4 px-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                          a.status === "Aktif"
                            ? "bg-[#DCFCE7] text-[#166534]"
                            : "bg-[#E2E8F0] text-[#475569]"
                        }`}
                      >
                        {a.status}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingAdminId(a.id);
                            setAdmUsername(a.username);
                            setAdmNama(a.nama);
                            setAdmJabatan(a.jabatan);
                            setAdmTelepon(a.telepon);
                            setShowAddAdmin(true);
                          }}
                          className="min-h-[38px] px-3 py-1.5 rounded-lg border-2 border-[#CBD5E1] hover:border-[#0284C7] text-xs font-bold text-[#0F223D] cursor-pointer"
                        >
                          Ubah
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const res = toggleStatusAdmin(a.id);
                            if (!res.ok) {
                              setFeedback({
                                type: "err",
                                text: res.error ?? "Gagal mengubah status.",
                              });
                            } else {
                              setFeedback({
                                type: "ok",
                                text: `Status pengurus ${a.nama} diperbarui.`,
                              });
                            }
                          }}
                          className="min-h-[38px] px-3 py-1.5 rounded-lg border-2 border-[#CBD5E1] hover:border-[#0F223D] text-xs font-bold text-[#0F223D] cursor-pointer"
                        >
                          {a.status === "Aktif" ? "Nonaktifkan" : "Aktifkan"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function AdminTransaksi({
  initialSub,
  onSubChange,
}: {
  initialSub: "setoran" | "penarikan" | "pengepul";
  onSubChange: (s: "setoran" | "penarikan" | "pengepul") => void;
}) {
  const {
    nasabahList,
    jenisSampahList,
    setoranList,
    penarikanList,
    penjualanList,
    catatSetoran,
    prosesPenarikan,
    ajukanPenarikan,
    reversalSetoran,
    tambahPenjualanPengepul,
  } = useSipbs();

  const activeNasabah = nasabahList.filter((n) => n.status === "Aktif");
  const activeJenisSampah = jenisSampahList.filter((j) => j.isActive);
  const [selectedNasabahId, setSelectedNasabahId] = useState(
    activeNasabah[0]?.id ?? ""
  );
  const [selectedJenisId, setSelectedJenisId] = useState(
    activeJenisSampah[0]?.id ?? ""
  );
  const [beratInput, setBeratInput] = useState("2.5");
  const [draftItems, setDraftItems] = useState<SetoranItem[]>([]);
  const [confirming, setConfirming] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  // Direct Admin withdrawal state
  const [wdNasabahId, setWdNasabahId] = useState(activeNasabah[0]?.id ?? "");
  const [wdJumlah, setWdJumlah] = useState("");
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  // Penjualan pengepul state
  const [namaPengepul, setNamaPengepul] = useState("");
  const [kategoriPengepul, setKategoriPengepul] =
    useState<KategoriSampah>("Plastik");
  const [beratPengepul, setBeratPengepul] = useState("");
  const [nilaiPengepul, setNilaiPengepul] = useState("");

  const currentJenis = activeJenisSampah.find((j) => j.id === selectedJenisId);
  const parsedBerat = Number(beratInput.replace(",", "."));
  const previewSubtotal =
    currentJenis && Number.isFinite(parsedBerat) && parsedBerat > 0
      ? Math.round(parsedBerat * currentJenis.hargaPerKg)
      : 0;

  function handleAddItem() {
    if (!currentJenis) return;
    if (!Number.isFinite(parsedBerat) || parsedBerat <= 0 || parsedBerat > 500) {
      setFeedback({
        type: "err",
        text: "Berat harus lebih dari 0 kg dan maksimal 500 kg per item.",
      });
      return;
    }
    const item: SetoranItem = {
      jenisSampahId: currentJenis.id,
      namaSampah: currentJenis.nama,
      kategori: currentJenis.kategori,
      beratKg: parsedBerat,
      hargaSatuan: currentJenis.hargaPerKg,
      subtotal: Math.round(parsedBerat * currentJenis.hargaPerKg),
    };
    setDraftItems((prev) => [...prev, item]);
    setBeratInput("");
    setFeedback(null);
  }

  function handleConfirmSave() {
    const itemsToSave =
      draftItems.length > 0
        ? draftItems
        : previewSubtotal > 0 && currentJenis
        ? [
            {
              jenisSampahId: currentJenis.id,
              namaSampah: currentJenis.nama,
              kategori: currentJenis.kategori,
              beratKg: parsedBerat,
              hargaSatuan: currentJenis.hargaPerKg,
              subtotal: previewSubtotal,
            },
          ]
        : [];
    const res = catatSetoran(selectedNasabahId, itemsToSave);
    if (!res.ok) {
      setFeedback({ type: "err", text: res.error ?? "Gagal menyimpan." });
      setConfirming(false);
      return;
    }
    setDraftItems([]);
    setBeratInput("");
    setConfirming(false);
    setFeedback({
      type: "ok",
      text: `Setoran ${res.setoran?.id} tersimpan (${formatRupiah(
        res.setoran?.totalNilai ?? 0
      )}). Saldo nasabah bertambah otomatis.`,
    });
  }

  const totalDraft =
    draftItems.length > 0
      ? draftItems.reduce((s, it) => s + it.subtotal, 0)
      : previewSubtotal;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F223D]">
          Transaksi Operasional
        </h1>
        <div className="inline-flex rounded-xl bg-[#E2E8F0] p-1 gap-1 self-start">
          <button
            type="button"
            onClick={() => {
              onSubChange("setoran");
              setFeedback(null);
            }}
            className={`min-h-[44px] px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 cursor-pointer ${
              initialSub === "setoran"
                ? "bg-[#15803D] text-white"
                : "text-[#334155]"
            }`}
          >
            <ArrowDownLeft className="w-4 h-4" />
            <span>Setoran Sampah</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onSubChange("penarikan");
              setFeedback(null);
            }}
            className={`min-h-[44px] px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 cursor-pointer ${
              initialSub === "penarikan"
                ? "bg-[#0F223D] text-white"
                : "text-[#334155]"
            }`}
          >
            <ArrowUpRight className="w-4 h-4" />
            <span>Penarikan Saldo</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onSubChange("pengepul");
              setFeedback(null);
            }}
            className={`min-h-[44px] px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 cursor-pointer ${
              initialSub === "pengepul"
                ? "bg-[#0284C7] text-white"
                : "text-[#334155]"
            }`}
          >
            <Truck className="w-4 h-4" />
            <span>Jual Pengepul</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className={`p-4 rounded-xl border-2 flex items-center gap-3 text-sm font-bold ${
            feedback.type === "ok"
              ? "bg-[#F0FDF4] border-[#16A34A] text-[#166534]"
              : "bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]"
          }`}
        >
          {feedback.type === "ok" ? (
            <CheckCircle2 className="w-5 h-5 shrink-0" />
          ) : (
            <XCircle className="w-5 h-5 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {initialSub === "setoran" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Form Setoran */}
          <section className="lg:col-span-6 bg-white border-2 border-[#CBD5E1] rounded-2xl p-6 space-y-5">
            <h2 className="text-xl font-extrabold text-[#0F223D]">
              Input Timbangan Setoran
            </h2>

            <div>
              <label className="block text-sm font-bold text-[#0F223D] mb-1.5">
                Pilih Nasabah Aktif
              </label>
              <select
                value={selectedNasabahId}
                onChange={(e) => setSelectedNasabahId(e.target.value)}
                disabled={confirming}
                className="w-full h-12 px-4 rounded-xl border-2 border-[#CBD5E1] bg-white text-base font-medium text-[#0F223D]"
              >
                {activeNasabah.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.nama} ({n.noRekening} · {n.rtRw})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-7">
                <label className="block text-sm font-bold text-[#0F223D] mb-1.5">
                  Jenis Sampah
                </label>
                <select
                  value={selectedJenisId}
                  onChange={(e) => setSelectedJenisId(e.target.value)}
                  disabled={confirming}
                  className="w-full h-12 px-3 rounded-xl border-2 border-[#CBD5E1] bg-white text-sm font-medium text-[#0F223D]"
                >
                  {activeJenisSampah.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.nama} — {formatRupiah(j.hargaPerKg)}/kg
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-5">
                <label className="block text-sm font-bold text-[#0F223D] mb-1.5">
                  Berat (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  disabled={confirming}
                  value={beratInput}
                  onChange={(e) => setBeratInput(e.target.value)}
                  placeholder="0.0"
                  className="w-full h-12 px-4 rounded-xl border-2 border-[#CBD5E1] font-mono-tabular text-lg font-bold text-[#0F223D]"
                />
              </div>
            </div>

            {!confirming && (
              <button
                type="button"
                onClick={handleAddItem}
                className="min-h-[44px] px-4 py-2 rounded-xl border-2 border-[#0284C7] text-[#0284C7] hover:bg-[#F0F9FF] text-sm font-bold flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah ke Daftar Item (Multi-Item)</span>
              </button>
            )}

            {draftItems.length > 0 && (
              <div className="border-2 border-[#E2E8F0] rounded-xl p-3 space-y-2 bg-[#F8FAFC]">
                <p className="text-xs font-extrabold text-[#475569] uppercase">
                  Daftar Item Setoran ({draftItems.length})
                </p>
                {draftItems.map((it, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between text-sm py-1.5 border-b last:border-b-0 border-[#E2E8F0]"
                  >
                    <span>
                      <strong>{it.namaSampah}</strong> · {formatKg(it.beratKg)}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tabular font-bold">
                        {formatRupiah(it.subtotal)}
                      </span>
                      {!confirming && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraftItems((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          className="text-[#DC2626] p-1 cursor-pointer"
                          title="Hapus item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Live Calculation Corridor Bar */}
            <div className="rounded-xl bg-[#0F223D] text-white p-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-[#BAE6FD] uppercase">
                  Total Nilai Setoran
                </p>
                <p className="text-sm text-[#CBD5E1] mt-0.5">
                  {draftItems.length > 0
                    ? `${draftItems.length} item siap dikonfirmasi`
                    : currentJenis && parsedBerat > 0
                    ? `${formatKg(parsedBerat)} × ${formatRupiah(
                        currentJenis.hargaPerKg
                      )}`
                    : "Masukkan berat untuk menghitung"}
                </p>
              </div>
              <div className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#4ADE80]">
                {formatRupiah(totalDraft)}
              </div>
            </div>

            {!confirming ? (
              <button
                type="button"
                disabled={totalDraft <= 0}
                onClick={() => setConfirming(true)}
                className="w-full min-h-[52px] rounded-xl bg-[#15803D] hover:bg-[#166534] disabled:bg-[#94A3B8] text-white font-bold text-base cursor-pointer transition-colors"
              >
                Periksa Ringkasan Sebelum Simpan
              </button>
            ) : (
              <div className="p-4 rounded-xl bg-[#FFFBEB] border-2 border-[#F59E0B] space-y-3">
                <p className="text-sm font-bold text-[#0F223D]">
                  Konfirmasi: Simpan setoran senilai{" "}
                  <span className="font-mono-tabular">
                    {formatRupiah(totalDraft)}
                  </span>{" "}
                  ke saldo nasabah? (Transaksi tersimpan tidak dapat diedit
                  langsung).
                </p>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setConfirming(false)}
                    className="flex-1 min-h-[48px] rounded-xl border-2 border-[#CBD5E1] bg-white font-bold text-[#334155] cursor-pointer"
                  >
                    Perbaiki Input
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmSave}
                    className="flex-1 min-h-[48px] rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-bold cursor-pointer"
                  >
                    Ya, Simpan Setoran
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Riwayat Setoran & Reversal */}
          <section className="lg:col-span-6 bg-white border-2 border-[#CBD5E1] rounded-2xl p-6 space-y-4">
            <h2 className="text-xl font-extrabold text-[#0F223D]">
              Riwayat Setoran &amp; Koreksi Reversal
            </h2>
            <div className="divide-y divide-[#E2E8F0]">
              {setoranList.map((s) => (
                <div key={s.id} className="py-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono-tabular text-xs font-bold text-[#475569]">
                        {s.id} · {s.tanggal}
                      </span>
                      <p className="font-bold text-[#0F223D]">
                        {s.nasabahNama}
                      </p>
                      <p className="text-sm text-[#475569]">
                        {s.items
                          .map(
                            (it) =>
                              `${it.namaSampah} (${formatKg(it.beratKg)})`
                          )
                          .join(", ")}
                      </p>
                      {s.reversalReason && (
                        <p className="text-xs font-semibold text-[#B91C1C] mt-1">
                          Alasan Reversal: {s.reversalReason}
                        </p>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <span
                        className={`font-mono-tabular font-bold text-base block ${
                          s.isReversal ? "text-[#B91C1C]" : "text-[#15803D]"
                        }`}
                      >
                        {s.totalNilai >= 0
                          ? `+ ${formatRupiah(s.totalNilai)}`
                          : formatRupiah(s.totalNilai)}
                      </span>
                      {!s.isReversal && (
                        <button
                          type="button"
                          onClick={() => {
                            const res = reversalSetoran(
                              s.id,
                              "Koreksi salah input berat oleh Admin"
                            );
                            if (!res.ok) {
                              setFeedback({
                                type: "err",
                                text: res.error ?? "Gagal reversal.",
                              });
                            } else {
                              setFeedback({
                                type: "ok",
                                text: `Transaksi pembalik untuk ${s.id} berhasil dicatat.`,
                              });
                            }
                          }}
                          className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-[#B91C1C] hover:underline cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Buat Reversal</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : initialSub === "penarikan" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Antrean Persetujuan Penarikan */}
          <section className="lg:col-span-7 bg-white border-2 border-[#CBD5E1] rounded-2xl p-6 space-y-4">
            <h2 className="text-xl font-extrabold text-[#0F223D]">
              Daftar Pengajuan Penarikan Tunai
            </h2>
            <div className="divide-y divide-[#E2E8F0]">
              {penarikanList.map((p) => (
                <div
                  key={p.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                          p.status === "Diajukan"
                            ? "bg-[#FEF3C7] text-[#92400E]"
                            : p.status === "Disetujui"
                            ? "bg-[#DCFCE7] text-[#166534]"
                            : "bg-[#FEE2E2] text-[#991B1B]"
                        }`}
                      >
                        {p.status.toUpperCase()}
                      </span>
                      <span className="font-mono-tabular text-xs text-[#475569]">
                        {p.id} · {p.tanggal}
                      </span>
                    </div>
                    <p className="font-bold text-[#0F223D]">
                      {p.nasabahNama}{" "}
                      <span className="font-normal text-sm text-[#475569]">
                        ({p.rtRw})
                      </span>
                    </p>
                    <p className="font-mono-tabular text-lg font-bold text-[#0F223D]">
                      {formatRupiah(p.jumlah)}
                    </p>
                    {p.alasanPenolakan && (
                      <p className="text-xs text-[#B91C1C]">
                        Alasan: {p.alasanPenolakan}
                      </p>
                    )}
                  </div>
                  {p.status === "Diajukan" && (
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const res = prosesPenarikan(p.id, "Disetujui");
                            setRejectingId(null);
                            setFeedback(
                              res.ok
                                ? {
                                    type: "ok",
                                    text: `Penarikan ${p.nasabahNama} disetujui. Serahkan uang tunai ${formatRupiah(
                                      p.jumlah
                                    )}.`,
                                  }
                                : { type: "err", text: res.error ?? "Gagal." }
                            );
                          }}
                          className="min-h-[44px] px-4 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-bold cursor-pointer"
                        >
                          Setujui Tunai
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRejectingId(rejectingId === p.id ? null : p.id);
                            setRejectReason("");
                          }}
                          className="min-h-[44px] px-4 rounded-xl border-2 border-[#DC2626] text-[#B91C1C] hover:bg-[#FEF2F2] text-sm font-bold cursor-pointer"
                        >
                          Tolak
                        </button>
                      </div>
                      {rejectingId === p.id && (
                        <div className="flex gap-2 items-center w-full sm:w-auto">
                          <input
                            type="text"
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            placeholder="Alasan penolakan..."
                            className="h-10 px-3 rounded-lg border-2 border-[#CBD5E1] text-sm"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const res = prosesPenarikan(
                                p.id,
                                "Ditolak",
                                rejectReason.trim() || "Ditolak oleh pengurus"
                              );
                              setRejectingId(null);
                              setRejectReason("");
                              setFeedback(
                                res.ok
                                  ? {
                                      type: "ok",
                                      text: `Pengajuan ${p.id} ditolak.`,
                                    }
                                  : { type: "err", text: res.error ?? "Gagal." }
                              );
                            }}
                            className="h-10 px-3 rounded-lg bg-[#B91C1C] text-white text-xs font-bold cursor-pointer"
                          >
                            Konfirmasi Tolak
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Input Penarikan di Lokasi */}
          <section className="lg:col-span-5 bg-white border-2 border-[#CBD5E1] rounded-2xl p-6 space-y-4">
            <h2 className="text-xl font-extrabold text-[#0F223D]">
              Input Penarikan di Lokasi
            </h2>
            <p className="text-sm text-[#475569]">
              Catat pengajuan penarikan langsung saat nasabah datang ke pos
              Bank Sampah.
            </p>
            <div>
              <label className="block text-sm font-bold mb-1.5">
                Pilih Nasabah
              </label>
              <select
                value={wdNasabahId}
                onChange={(e) => setWdNasabahId(e.target.value)}
                className="w-full h-12 px-3 rounded-xl border-2 border-[#CBD5E1] bg-white text-sm font-medium"
              >
                {activeNasabah.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.nama} — Saldo: {formatRupiah(n.saldo)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold mb-1.5">
                Nominal Penarikan (Rp)
              </label>
              <input
                type="number"
                value={wdJumlah}
                onChange={(e) => setWdJumlah(e.target.value)}
                placeholder="Contoh: 25000"
                className="w-full h-12 px-4 rounded-xl border-2 border-[#CBD5E1] font-mono-tabular text-lg font-bold"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                const res = ajukanPenarikan(wdNasabahId, Number(wdJumlah));
                if (!res.ok) {
                  setFeedback({ type: "err", text: res.error ?? "Gagal." });
                } else {
                  setWdJumlah("");
                  setFeedback({
                    type: "ok",
                    text: "Pengajuan penarikan ditambahkan ke antrean persetujuan.",
                  });
                }
              }}
              className="w-full min-h-[48px] rounded-xl bg-[#0F223D] hover:bg-[#173258] text-white font-bold cursor-pointer"
            >
              Ajukan Penarikan
            </button>
          </section>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-5 bg-white border-2 border-[#CBD5E1] rounded-2xl p-6 space-y-4">
            <h2 className="text-xl font-extrabold text-[#0F223D]">
              Catat Penjualan ke Pengepul
            </h2>
            <p className="text-sm text-[#475569]">
              Penjualan sampah terkumpul ke pengepul dicatat sebagai kas masuk
              bank sampah.
            </p>
            <div>
              <label className="block text-sm font-bold mb-1.5">
                Nama Pengepul / Mitra
              </label>
              <input
                type="text"
                value={namaPengepul}
                onChange={(e) => setNamaPengepul(e.target.value)}
                placeholder="Contoh: CV Berkah Daur Ulang"
                className="w-full h-12 px-4 rounded-xl border-2 border-[#CBD5E1]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-bold mb-1.5">
                  Kategori
                </label>
                <select
                  value={kategoriPengepul}
                  onChange={(e) =>
                    setKategoriPengepul(e.target.value as KategoriSampah)
                  }
                  className="w-full h-12 px-3 rounded-xl border-2 border-[#CBD5E1] bg-white"
                >
                  <option value="Plastik">Plastik</option>
                  <option value="Kertas">Kertas</option>
                  <option value="Logam">Logam</option>
                  <option value="Kaca">Kaca</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold mb-1.5">
                  Berat (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={beratPengepul}
                  onChange={(e) => setBeratPengepul(e.target.value)}
                  placeholder="100.0"
                  className="w-full h-12 px-4 rounded-xl border-2 border-[#CBD5E1] font-mono-tabular font-bold"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold mb-1.5">
                Total Nilai Jual (Rp)
              </label>
              <input
                type="number"
                value={nilaiPengepul}
                onChange={(e) => setNilaiPengepul(e.target.value)}
                placeholder="350000"
                className="w-full h-12 px-4 rounded-xl border-2 border-[#CBD5E1] font-mono-tabular text-lg font-bold"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                const b = Number(beratPengepul);
                const v = Number(nilaiPengepul);
                if (!namaPengepul.trim() || b <= 0 || v <= 0) {
                  setFeedback({
                    type: "err",
                    text: "Nama pengepul, berat (> 0), dan total nilai jual wajib diisi.",
                  });
                  return;
                }
                tambahPenjualanPengepul({
                  namaPengepul,
                  kategori: kategoriPengepul,
                  beratKg: b,
                  totalNilai: v,
                });
                setNamaPengepul("");
                setBeratPengepul("");
                setNilaiPengepul("");
                setFeedback({
                  type: "ok",
                  text: "Penjualan ke pengepul berhasil dicatat sebagai kas masuk.",
                });
              }}
              className="w-full min-h-[48px] rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold cursor-pointer"
            >
              Simpan Penjualan Pengepul
            </button>
          </section>

          <section className="lg:col-span-7 bg-white border-2 border-[#CBD5E1] rounded-2xl p-6 space-y-4">
            <h2 className="text-xl font-extrabold text-[#0F223D]">
              Riwayat Penjualan Pengepul
            </h2>
            <div className="divide-y divide-[#E2E8F0]">
              {penjualanList.map((p) => (
                <div
                  key={p.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-bold text-[#0F223D]">
                      {p.namaPengepul} · {p.kategori}
                    </p>
                    <p className="text-sm text-[#475569]">
                      {p.id} · {p.tanggal} · {formatKg(p.beratKg)}
                    </p>
                  </div>
                  <span className="font-mono-tabular text-lg font-bold text-[#0284C7]">
                    + {formatRupiah(p.totalNilai)}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function AdminLaporan() {
  const { nasabahList, setoranList, penarikanList, penjualanList } = useSipbs();
  const [filterKategori, setFilterKategori] = useState<
    "Semua" | KategoriSampah
  >("Semua");
  const [filterNasabahId, setFilterNasabahId] = useState<string>("Semua");
  const [filterPeriode, setFilterPeriode] = useState<string>("Semua");

  const kasMasuk = useMemo(
    () => penjualanList.reduce((s, p) => s + p.totalNilai, 0),
    [penjualanList]
  );
  const kasKeluar = useMemo(
    () =>
      penarikanList
        .filter((p) => p.status === "Disetujui")
        .reduce((s, p) => s + p.jumlah, 0),
    [penarikanList]
  );

  const filteredSetoran = useMemo(
    () =>
      setoranList.filter((s) => {
        const matchKat =
          filterKategori === "Semua" ||
          s.items.some((it) => it.kategori === filterKategori);
        const matchNasabah =
          filterNasabahId === "Semua" || s.nasabahId === filterNasabahId;
        const matchPeriode =
          filterPeriode === "Semua" || s.tanggal.startsWith(filterPeriode);
        return matchKat && matchNasabah && matchPeriode;
      }),
    [setoranList, filterKategori, filterNasabahId, filterPeriode]
  );

  const volumeByKategori = useMemo(() => {
    const kategoriList: KategoriSampah[] = [
      "Plastik",
      "Kertas",
      "Logam",
      "Kaca",
    ];
    return kategoriList.map((kat) => {
      const kg = filteredSetoran.reduce(
        (sum, s) =>
          sum +
          s.items
            .filter((it) => it.kategori === kat)
            .reduce((isum, it) => isum + it.beratKg, 0),
        0
      );
      return { kategori: kat, kg };
    });
  }, [filteredSetoran]);

  function handleExportCsv() {
    const header = [
      "ID Transaksi",
      "Tanggal",
      "Nasabah",
      "RT/RW",
      "Item Sampah",
      "Total Nilai (Rp)",
      "Petugas",
    ];
    const rows = filteredSetoran.map((s) => [
      s.id,
      s.tanggal,
      s.nasabahNama,
      s.rtRw,
      s.items.map((it) => `${it.namaSampah} (${it.beratKg} kg)`).join("; "),
      String(s.totalNilai),
      s.petugasNama,
    ]);
    downloadCsv("rekap-setoran-sipbs.csv", [header, ...rows]);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F223D]">
            Laporan &amp; Arus Kas
          </h1>
          <p className="text-sm text-[#475569] mt-1">
            Kas masuk berasal dari penjualan ke pengepul; setoran warga
            dicatat sebagai kewajiban saldo.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="min-h-[48px] px-4 py-2.5 rounded-xl border-2 border-[#0F223D] text-[#0F223D] hover:bg-[#E2E8F0] font-bold flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-5 h-5" />
            <span>Ekspor CSV / Excel</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#0F223D] hover:bg-[#173258] text-white font-bold flex items-center gap-2 cursor-pointer"
          >
            <Printer className="w-5 h-5" />
            <span>Cetak Rekap</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border-2 border-[#CBD5E1] rounded-2xl p-5">
          <p className="text-xs font-extrabold text-[#0284C7] uppercase">
            Kas Masuk (Pengepul)
          </p>
          <p className="font-mono-tabular text-2xl font-bold text-[#0F223D] mt-2">
            {formatRupiah(kasMasuk)}
          </p>
        </div>
        <div className="bg-white border-2 border-[#CBD5E1] rounded-2xl p-5">
          <p className="text-xs font-extrabold text-[#B45309] uppercase">
            Kas Keluar (Tarik Tunai)
          </p>
          <p className="font-mono-tabular text-2xl font-bold text-[#0F223D] mt-2">
            {formatRupiah(kasKeluar)}
          </p>
        </div>
        <div className="bg-white border-2 border-[#CBD5E1] rounded-2xl p-5">
          <p className="text-xs font-extrabold text-[#15803D] uppercase">
            Total Transaksi Setoran
          </p>
          <p className="font-mono-tabular text-2xl font-bold text-[#0F223D] mt-2">
            {filteredSetoran.length} Transaksi
          </p>
        </div>
      </div>

      {/* Volume Sampah per Kategori Pie Chart (FR-8.2) */}
      <div className="bg-white border-2 border-[#CBD5E1] rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-[#0F223D]">
            Grafik Pie Proporsi Volume Sampah
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter Periode"
              value={filterPeriode}
              onChange={(e) => setFilterPeriode(e.target.value)}
              className="h-9 px-3 rounded-lg border border-[#CBD5E1] bg-white text-xs font-bold text-[#0F223D]"
            >
              <option value="Semua">Semua Periode</option>
              <option value="2026-12">Desember 2026</option>
              <option value="2026-11">November 2026</option>
            </select>
            <select
              aria-label="Filter Nasabah"
              value={filterNasabahId}
              onChange={(e) => setFilterNasabahId(e.target.value)}
              className="h-9 px-3 rounded-lg border border-[#CBD5E1] bg-white text-xs font-bold text-[#0F223D]"
            >
              <option value="Semua">Semua Nasabah</option>
              {nasabahList.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.nama}
                </option>
              ))}
            </select>
            {(["Semua", "Plastik", "Kertas", "Logam", "Kaca"] as const).map(
              (kat) => (
                <button
                  key={kat}
                  type="button"
                  onClick={() => setFilterKategori(kat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                    filterKategori === kat
                      ? "bg-[#0F223D] text-white"
                      : "bg-[#F1F5F9] text-[#334155] hover:bg-[#E2E8F0]"
                  }`}
                >
                  {kat}
                </button>
              )
            )}
          </div>
        </div>
        {(() => {
          const pieColors: Record<KategoriSampah, string> = {
            Plastik: "#16A34A",
            Kertas: "#D97706",
            Logam: "#4F46E5",
            Kaca: "#0284C7",
          };
          const totalKg = volumeByKategori.reduce(
            (sum, v) => sum + Math.max(0, v.kg),
            0
          );
          const radius = 25;
          const circumference = 2 * Math.PI * radius;
          let accumulated = 0;

          return (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5 flex flex-col items-center justify-center">
                {totalKg <= 0 ? (
                  <div className="w-52 h-52 rounded-full bg-[#F1F5F9] border-2 border-[#CBD5E1] flex items-center justify-center text-sm font-bold text-[#475569]">
                    Tidak ada data
                  </div>
                ) : (
                  <div className="relative w-56 h-56 flex items-center justify-center">
                    <svg
                      viewBox="0 0 100 100"
                      className="w-full h-full -rotate-90"
                      role="img"
                      aria-label="Grafik Pie Proporsi Volume Sampah"
                    >
                      {volumeByKategori.map((item) => {
                        const val = Math.max(0, item.kg);
                        if (val === 0) return null;
                        const sliceLen = (val / totalKg) * circumference;
                        const offset = -accumulated;
                        accumulated += sliceLen;
                        return (
                          <circle
                            key={item.kategori}
                            cx="50"
                            cy="50"
                            r={radius}
                            fill="transparent"
                            stroke={pieColors[item.kategori]}
                            strokeWidth="50"
                            strokeDasharray={`${sliceLen} ${circumference}`}
                            strokeDashoffset={offset}
                          />
                        );
                      })}
                    </svg>
                  </div>
                )}
                <p className="mt-3 text-sm font-bold text-[#475569]">
                  Total Terfilter:{" "}
                  <span className="font-mono-tabular text-[#0F223D]">
                    {formatKg(totalKg)}
                  </span>
                </p>
              </div>

              <div className="md:col-span-7 space-y-3">
                {volumeByKategori.map((item) => {
                  const val = Math.max(0, item.kg);
                  const pct =
                    totalKg > 0 ? Math.round((val / totalKg) * 100) : 0;
                  return (
                    <div
                      key={item.kategori}
                      className="p-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="w-4 h-4 rounded-sm shrink-0"
                          style={{
                            backgroundColor: pieColors[item.kategori],
                          }}
                        />
                        <span className="font-bold text-[#0F223D]">
                          {item.kategori}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 font-mono-tabular text-sm">
                        <span className="font-bold text-[#0F223D]">
                          {formatKg(val)}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#CBD5E1] font-bold text-[#334155] min-w-[52px] text-center">
                          {pct}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </div>

      <div className="bg-white border-2 border-[#CBD5E1] rounded-2xl p-6">
        <h2 className="text-lg font-extrabold text-[#0F223D] mb-4">
          Riwayat Penjualan ke Pengepul
        </h2>
        <div className="divide-y divide-[#E2E8F0]">
          {penjualanList.map((p) => (
            <div
              key={p.id}
              className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div>
                <p className="font-bold text-[#0F223D]">
                  {p.namaPengepul} · {p.kategori}
                </p>
                <p className="text-sm text-[#475569]">
                  {p.tanggal} · {formatKg(p.beratKg)} · Dicatat oleh{" "}
                  {p.petugasNama}
                </p>
              </div>
              <span className="font-mono-tabular font-bold text-[#0284C7] text-lg">
                + {formatRupiah(p.totalNilai)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
