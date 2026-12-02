"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  AdminUser,
  INITIAL_ADMIN,
  INITIAL_JENIS_SAMPAH,
  INITIAL_NASABAH,
  INITIAL_PENARIKAN,
  INITIAL_PENJUALAN,
  INITIAL_RIWAYAT_HARGA,
  INITIAL_SETORAN,
  JenisSampah,
  Nasabah,
  Penarikan,
  PenjualanPengepul,
  RiwayatHarga,
  Setoran,
  SetoranItem,
  UserRole,
} from "./sipbs-data";

export interface AuthSession {
  role: UserRole;
  name: string;
  adminId?: string;
  nasabahId?: string;
}

interface SipbsContextValue {
  session: AuthSession | null;
  adminList: AdminUser[];
  nasabahList: Nasabah[];
  jenisSampahList: JenisSampah[];
  setoranList: Setoran[];
  penarikanList: Penarikan[];
  penjualanList: PenjualanPengepul[];
  riwayatHargaList: RiwayatHarga[];
  login: (username: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  catatSetoran: (
    nasabahId: string,
    items: SetoranItem[]
  ) => { ok: boolean; error?: string; setoran?: Setoran };
  ajukanPenarikan: (
    nasabahId: string,
    jumlah: number
  ) => { ok: boolean; error?: string };
  prosesPenarikan: (
    penarikanId: string,
    aksi: "Disetujui" | "Ditolak",
    alasan?: string
  ) => { ok: boolean; error?: string };
  reversalSetoran: (
    setoranId: string,
    alasan: string
  ) => { ok: boolean; error?: string };
  tambahNasabah: (data: {
    nama: string;
    alamat: string;
    rtRw: string;
    telepon: string;
  }) => Nasabah;
  ubahNasabah: (
    nasabahId: string,
    data: { nama: string; alamat: string; rtRw: string; telepon: string }
  ) => void;
  resetPasswordNasabah: (nasabahId: string) => string;
  gantiPassword: (
    oldPass: string,
    newPass: string
  ) => { ok: boolean; error?: string };
  toggleStatusNasabah: (nasabahId: string) => { ok: boolean; error?: string };
  updateHargaSampah: (jenisId: string, hargaBaru: number) => void;
  toggleJenisSampahActive: (jenisId: string) => void;
  tambahJenisSampah: (data: {
    nama: string;
    kategori: JenisSampah["kategori"];
    hargaPerKg: number;
  }) => void;
  tambahPenjualanPengepul: (data: {
    namaPengepul: string;
    kategori: JenisSampah["kategori"];
    beratKg: number;
    totalNilai: number;
  }) => void;
  tambahAdmin: (data: {
    username: string;
    nama: string;
    jabatan: string;
    telepon: string;
  }) => { ok: boolean; error?: string };
  ubahAdmin: (
    adminId: string,
    data: { nama: string; jabatan: string; telepon: string }
  ) => void;
  toggleStatusAdmin: (adminId: string) => { ok: boolean; error?: string };
}

const SipbsContext = createContext<SipbsContextValue | null>(null);

function nowFormatted(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

const STORAGE_KEY = "sipbs_state_v1";
const SESSION_KEY = "sipbs_session_v1";

export function SipbsProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [adminList, setAdminList] = useState<AdminUser[]>(INITIAL_ADMIN);
  const [nasabahList, setNasabahList] = useState<Nasabah[]>(INITIAL_NASABAH);
  const [jenisSampahList, setJenisSampahList] =
    useState<JenisSampah[]>(INITIAL_JENIS_SAMPAH);
  const [setoranList, setSetoranList] = useState<Setoran[]>(INITIAL_SETORAN);
  const [penarikanList, setPenarikanList] =
    useState<Penarikan[]>(INITIAL_PENARIKAN);
  const [penjualanList, setPenjualanList] =
    useState<PenjualanPengepul[]>(INITIAL_PENJUALAN);
  const [riwayatHargaList, setRiwayatHargaList] =
    useState<RiwayatHarga[]>(INITIAL_RIWAYAT_HARGA);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.adminList)) setAdminList(parsed.adminList);
        if (Array.isArray(parsed.nasabahList))
          setNasabahList(parsed.nasabahList);
        if (Array.isArray(parsed.jenisSampahList))
          setJenisSampahList(parsed.jenisSampahList);
        if (Array.isArray(parsed.setoranList))
          setSetoranList(parsed.setoranList);
        if (Array.isArray(parsed.penarikanList))
          setPenarikanList(parsed.penarikanList);
        if (Array.isArray(parsed.penjualanList))
          setPenjualanList(parsed.penjualanList);
        if (Array.isArray(parsed.riwayatHargaList))
          setRiwayatHargaList(parsed.riwayatHargaList);
      }
      const rawSession = window.sessionStorage.getItem(SESSION_KEY);
      if (rawSession) {
        const parsedSession = JSON.parse(rawSession);
        if (parsedSession && parsedSession.role && parsedSession.name) {
          setSession(parsedSession);
        }
      }
    } catch {
      // Ignore malformed localStorage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          adminList,
          nasabahList,
          jenisSampahList,
          setoranList,
          penarikanList,
          penjualanList,
          riwayatHargaList,
        })
      );
    } catch {
      // Ignore quota errors
    }
  }, [
    hydrated,
    adminList,
    nasabahList,
    jenisSampahList,
    setoranList,
    penarikanList,
    penjualanList,
    riwayatHargaList,
  ]);

  function login(username: string, password: string) {
    const cleanUser = username.trim().toLowerCase();
    if (!cleanUser || !password.trim()) {
      return {
        ok: false,
        error: "Masukkan username dan kata sandi terlebih dahulu.",
      };
    }
    const foundAdmin = adminList.find(
      (a) => a.username.toLowerCase() === cleanUser
    );
    if (foundAdmin && password === "admin123") {
      if (foundAdmin.status !== "Aktif") {
        return {
          ok: false,
          error: "Akun pengurus ini sedang nonaktif. Hubungi Ketua Pengurus.",
        };
      }
      setSession({
        role: "admin",
        name: `${foundAdmin.nama} (Admin)`,
        adminId: foundAdmin.id,
      });
      try {
        window.sessionStorage.setItem(
          SESSION_KEY,
          JSON.stringify({
            role: "admin",
            name: `${foundAdmin.nama} (Admin)`,
            adminId: foundAdmin.id,
          })
        );
      } catch {}
      return { ok: true };
    }
    const found = nasabahList.find(
      (n) => n.username.toLowerCase() === cleanUser
    );
    if (found && password === "warga123") {
      if (found.status !== "Aktif") {
        return {
          ok: false,
          error: "Akun nasabah sedang nonaktif. Hubungi pengurus Bank Sampah.",
        };
      }
      const s = { role: "nasabah" as const, name: found.nama, nasabahId: found.id };
      setSession(s);
      try {
        window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(s));
      } catch {}
      return { ok: true };
    }
    return {
      ok: false,
      error: "Username atau kata sandi tidak sesuai. Silakan periksa kembali.",
    };
  }

  function logout() {
    setSession(null);
    try {
      window.sessionStorage.removeItem(SESSION_KEY);
    } catch {}
  }

  function catatSetoran(nasabahId: string, items: SetoranItem[]) {
    const nasabah = nasabahList.find((n) => n.id === nasabahId);
    if (!nasabah) {
      return { ok: false, error: "Nasabah tidak ditemukan." };
    }
    if (nasabah.status !== "Aktif") {
      return {
        ok: false,
        error: "Nasabah berstatus Nonaktif dan tidak dapat bertransaksi.",
      };
    }
    if (items.length === 0) {
      return { ok: false, error: "Tambahkan minimal satu jenis sampah." };
    }
    const totalNilai = Math.round(
      items.reduce((sum, item) => sum + item.subtotal, 0)
    );
    const newSetoran: Setoran = {
      id: `TRX-${Date.now().toString().slice(-6)}`,
      nasabahId: nasabah.id,
      nasabahNama: nasabah.nama,
      rtRw: nasabah.rtRw,
      petugasNama: session?.name ?? "Ibu Siti (Admin)",
      tanggal: nowFormatted(),
      items,
      totalNilai,
    };
    setSetoranList((prev) => [newSetoran, ...prev]);
    setNasabahList((prev) =>
      prev.map((n) =>
        n.id === nasabahId ? { ...n, saldo: n.saldo + totalNilai } : n
      )
    );
    return { ok: true, setoran: newSetoran };
  }

  function ajukanPenarikan(nasabahId: string, jumlah: number) {
    const nasabah = nasabahList.find((n) => n.id === nasabahId);
    if (!nasabah) return { ok: false, error: "Nasabah tidak ditemukan." };
    if (nasabah.status !== "Aktif") {
      return {
        ok: false,
        error: "Akun berstatus Nonaktif tidak dapat mengajukan penarikan.",
      };
    }
    if (!Number.isFinite(jumlah) || jumlah <= 0) {
      return { ok: false, error: "Jumlah penarikan harus lebih dari Rp 0." };
    }
    if (jumlah > nasabah.saldo) {
      return {
        ok: false,
        error: `Saldo tidak mencukupi. Saldo aktif saat ini Rp ${new Intl.NumberFormat(
          "id-ID"
        ).format(nasabah.saldo)}.`,
      };
    }
    const baru: Penarikan = {
      id: `WD-${Date.now().toString().slice(-6)}`,
      nasabahId: nasabah.id,
      nasabahNama: nasabah.nama,
      rtRw: nasabah.rtRw,
      jumlah: Math.round(jumlah),
      status: "Diajukan",
      tanggal: nowFormatted(),
    };
    setPenarikanList((prev) => [baru, ...prev]);
    return { ok: true };
  }

  function prosesPenarikan(
    penarikanId: string,
    aksi: "Disetujui" | "Ditolak",
    alasan?: string
  ) {
    const target = penarikanList.find((p) => p.id === penarikanId);
    if (!target || target.status !== "Diajukan") {
      return { ok: false, error: "Pengajuan penarikan sudah diproses." };
    }
    if (aksi === "Disetujui") {
      const nasabah = nasabahList.find((n) => n.id === target.nasabahId);
      if (!nasabah || target.jumlah > nasabah.saldo) {
        return {
          ok: false,
          error: "Saldo nasabah tidak mencukupi untuk disetujui.",
        };
      }
      setNasabahList((prev) =>
        prev.map((n) =>
          n.id === target.nasabahId
            ? { ...n, saldo: n.saldo - target.jumlah }
            : n
        )
      );
    }
    setPenarikanList((prev) =>
      prev.map((p) =>
        p.id === penarikanId
          ? {
              ...p,
              status: aksi,
              petugasNama: session?.name ?? "Ibu Siti (Admin)",
              alasanPenolakan: aksi === "Ditolak" ? alasan || "Ditolak pengurus" : undefined,
            }
          : p
      )
    );
    return { ok: true };
  }

  function reversalSetoran(setoranId: string, alasan: string) {
    const target = setoranList.find((s) => s.id === setoranId);
    if (!target) return { ok: false, error: "Transaksi tidak ditemukan." };
    if (target.isReversal) {
      return { ok: false, error: "Transaksi pembalik tidak dapat dibalik ulang." };
    }
    const nasabah = nasabahList.find((n) => n.id === target.nasabahId);
    if (!nasabah || nasabah.saldo < target.totalNilai) {
      return {
        ok: false,
        error: "Saldo nasabah tidak cukup untuk koreksi reversal ini.",
      };
    }
    const rev: Setoran = {
      id: `REV-${Date.now().toString().slice(-6)}`,
      nasabahId: target.nasabahId,
      nasabahNama: target.nasabahNama,
      rtRw: target.rtRw,
      petugasNama: session?.name ?? "Ibu Siti (Admin)",
      tanggal: nowFormatted(),
      items: target.items.map((it) => ({
        ...it,
        beratKg: -it.beratKg,
        subtotal: -it.subtotal,
      })),
      totalNilai: -target.totalNilai,
      isReversal: true,
      reversalReason: `${target.id}: ${alasan || "Koreksi berat timbangan"}`,
    };
    setSetoranList((prev) => [rev, ...prev]);
    setNasabahList((prev) =>
      prev.map((n) =>
        n.id === target.nasabahId
          ? { ...n, saldo: n.saldo - target.totalNilai }
          : n
      )
    );
    return { ok: true };
  }

  function tambahNasabah(data: {
    nama: string;
    alamat: string;
    rtRw: string;
    telepon: string;
  }) {
    const nextNum = String(nasabahList.length + 65).padStart(4, "0");
    const baru: Nasabah = {
      id: `nsb-${Date.now().toString().slice(-5)}`,
      noRekening: `BS-${nextNum}`,
      username: data.nama.toLowerCase().replace(/[^a-z]/g, "").slice(0, 8) || "warga",
      nama: data.nama,
      alamat: data.alamat,
      rtRw: data.rtRw,
      telepon: data.telepon,
      saldo: 0,
      status: "Aktif",
      createdAt: nowFormatted().slice(0, 10),
    };
    setNasabahList((prev) => [baru, ...prev]);
    return baru;
  }

  function toggleStatusNasabah(nasabahId: string) {
    const target = nasabahList.find((n) => n.id === nasabahId);
    if (!target) return { ok: false, error: "Nasabah tidak ditemukan." };
    if (target.status === "Aktif" && target.saldo > 0) {
      return {
        ok: false,
        error:
          "Nasabah masih memiliki saldo > Rp 0. Selesaikan penarikan saldo sebelum menonaktifkan.",
      };
    }
    setNasabahList((prev) =>
      prev.map((n) =>
        n.id === nasabahId
          ? { ...n, status: n.status === "Aktif" ? "Nonaktif" : "Aktif" }
          : n
      )
    );
    return { ok: true };
  }

  function updateHargaSampah(jenisId: string, hargaBaru: number) {
    if (!Number.isFinite(hargaBaru) || hargaBaru <= 0) return;
    const rounded = Math.round(hargaBaru);
    const target = jenisSampahList.find((j) => j.id === jenisId);
    if (target && target.hargaPerKg !== rounded) {
      setRiwayatHargaList((prev) => [
        {
          id: `RH-${Date.now().toString().slice(-5)}`,
          jenisSampahId: target.id,
          namaSampah: target.nama,
          hargaLama: target.hargaPerKg,
          hargaBaru: rounded,
          diubahOleh: session?.name ?? "Ibu Siti (Admin)",
          tanggal: nowFormatted(),
        },
        ...prev,
      ]);
    }
    setJenisSampahList((prev) =>
      prev.map((j) => (j.id === jenisId ? { ...j, hargaPerKg: rounded } : j))
    );
  }

  function toggleJenisSampahActive(jenisId: string) {
    setJenisSampahList((prev) =>
      prev.map((j) => (j.id === jenisId ? { ...j, isActive: !j.isActive } : j))
    );
  }

  function ubahNasabah(
    nasabahId: string,
    data: { nama: string; alamat: string; rtRw: string; telepon: string }
  ) {
    setNasabahList((prev) =>
      prev.map((n) => (n.id === nasabahId ? { ...n, ...data } : n))
    );
  }

  function resetPasswordNasabah(nasabahId: string) {
    const target = nasabahList.find((n) => n.id === nasabahId);
    return target
      ? `Kata sandi ${target.nama} (${target.username}) direset ke default: warga123`
      : "Kata sandi direset ke default.";
  }

  function gantiPassword(oldPass: string, newPass: string) {
    if (!oldPass.trim() || newPass.trim().length < 6) {
      return {
        ok: false,
        error:
          "Kata sandi lama wajib diisi dan kata sandi baru minimal 6 karakter.",
      };
    }
    return { ok: true };
  }

  function tambahPenjualanPengepul(data: {
    namaPengepul: string;
    kategori: JenisSampah["kategori"];
    beratKg: number;
    totalNilai: number;
  }) {
    const baru: PenjualanPengepul = {
      id: `PJL-${Date.now().toString().slice(-6)}`,
      tanggal: nowFormatted(),
      namaPengepul: data.namaPengepul.trim(),
      kategori: data.kategori,
      beratKg: data.beratKg,
      totalNilai: Math.round(data.totalNilai),
      petugasNama: session?.name ?? "Ibu Siti (Admin)",
    };
    setPenjualanList((prev) => [baru, ...prev]);
  }

  function tambahJenisSampah(data: {
    nama: string;
    kategori: JenisSampah["kategori"];
    hargaPerKg: number;
  }) {
    const baru: JenisSampah = {
      id: `smp-${Date.now().toString().slice(-5)}`,
      nama: data.nama,
      kategori: data.kategori,
      hargaPerKg: Math.round(data.hargaPerKg),
      isActive: true,
    };
    setJenisSampahList((prev) => [...prev, baru]);
  }

  function tambahAdmin(data: {
    username: string;
    nama: string;
    jabatan: string;
    telepon: string;
  }) {
    const cleanUsername = data.username.trim().toLowerCase();
    if (!cleanUsername || !data.nama.trim()) {
      return { ok: false, error: "Username dan nama pengurus wajib diisi." };
    }
    if (adminList.some((a) => a.username.toLowerCase() === cleanUsername)) {
      return { ok: false, error: "Username admin sudah digunakan." };
    }
    const baru: AdminUser = {
      id: `adm-${Date.now().toString().slice(-5)}`,
      username: cleanUsername,
      nama: data.nama.trim(),
      jabatan: data.jabatan.trim() || "Petugas Operasional",
      telepon: data.telepon.trim() || "-",
      status: "Aktif",
      createdAt: nowFormatted().slice(0, 10),
    };
    setAdminList((prev) => [...prev, baru]);
    return { ok: true };
  }

  function ubahAdmin(
    adminId: string,
    data: { nama: string; jabatan: string; telepon: string }
  ) {
    setAdminList((prev) =>
      prev.map((a) => (a.id === adminId ? { ...a, ...data } : a))
    );
  }

  function toggleStatusAdmin(adminId: string) {
    if (session?.adminId === adminId) {
      return {
        ok: false,
        error: "Anda tidak dapat menonaktifkan akun yang sedang dipakai login.",
      };
    }
    setAdminList((prev) =>
      prev.map((a) =>
        a.id === adminId
          ? { ...a, status: a.status === "Aktif" ? "Nonaktif" : "Aktif" }
          : a
      )
    );
    return { ok: true };
  }

  return (
    <SipbsContext.Provider
      value={{
        session,
        adminList,
        nasabahList,
        jenisSampahList,
        setoranList,
        penarikanList,
        penjualanList,
        riwayatHargaList,
        login,
        logout,
        catatSetoran,
        ajukanPenarikan,
        prosesPenarikan,
        reversalSetoran,
        tambahNasabah,
        ubahNasabah,
        resetPasswordNasabah,
        gantiPassword,
        toggleStatusNasabah,
        updateHargaSampah,
        toggleJenisSampahActive,
        tambahJenisSampah,
        tambahPenjualanPengepul,
        tambahAdmin,
        ubahAdmin,
        toggleStatusAdmin,
      }}
    >
      {children}
    </SipbsContext.Provider>
  );
}

export function useSipbs() {
  const ctx = useContext(SipbsContext);
  if (!ctx) {
    throw new Error("useSipbs harus dipakai di dalam SipbsProvider");
  }
  return ctx;
}
