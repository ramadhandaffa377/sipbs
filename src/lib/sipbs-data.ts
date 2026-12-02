export type UserRole = "admin" | "nasabah";

export interface AdminUser {
  id: string;
  username: string;
  nama: string;
  jabatan: string;
  telepon: string;
  status: "Aktif" | "Nonaktif";
  createdAt: string;
}

export type KategoriSampah = "Plastik" | "Kertas" | "Logam" | "Kaca";

export interface Nasabah {
  id: string;
  noRekening: string;
  username: string;
  nama: string;
  alamat: string;
  rtRw: string;
  telepon: string;
  saldo: number;
  status: "Aktif" | "Nonaktif";
  createdAt: string;
}

export interface JenisSampah {
  id: string;
  nama: string;
  kategori: KategoriSampah;
  hargaPerKg: number;
  isActive: boolean;
}

export interface SetoranItem {
  jenisSampahId: string;
  namaSampah: string;
  kategori: KategoriSampah;
  beratKg: number;
  hargaSatuan: number;
  subtotal: number;
}

export interface Setoran {
  id: string;
  nasabahId: string;
  nasabahNama: string;
  rtRw: string;
  petugasNama: string;
  tanggal: string;
  items: SetoranItem[];
  totalNilai: number;
  isReversal?: boolean;
  reversalReason?: string;
}

export type StatusPenarikan = "Diajukan" | "Disetujui" | "Ditolak";

export interface Penarikan {
  id: string;
  nasabahId: string;
  nasabahNama: string;
  rtRw: string;
  jumlah: number;
  status: StatusPenarikan;
  petugasNama?: string;
  tanggal: string;
  alasanPenolakan?: string;
}

export interface PenjualanPengepul {
  id: string;
  tanggal: string;
  namaPengepul: string;
  kategori: KategoriSampah;
  beratKg: number;
  totalNilai: number;
  petugasNama: string;
}

export interface RiwayatHarga {
  id: string;
  jenisSampahId: string;
  namaSampah: string;
  hargaLama: number;
  hargaBaru: number;
  diubahOleh: string;
  tanggal: string;
}

export const KATEGORI_STYLE: Record<
  KategoriSampah,
  { badgeBg: string; badgeText: string; dot: string; border: string }
> = {
  Plastik: {
    badgeBg: "bg-[#DCFCE7]",
    badgeText: "text-[#166534]",
    dot: "bg-[#16A34A]",
    border: "border-[#BBF7D0]",
  },
  Kertas: {
    badgeBg: "bg-[#FEF3C7]",
    badgeText: "text-[#92400E]",
    dot: "bg-[#D97706]",
    border: "border-[#FDE68A]",
  },
  Logam: {
    badgeBg: "bg-[#E0E7FF]",
    badgeText: "text-[#3730A3]",
    dot: "bg-[#4F46E5]",
    border: "border-[#C7D2FE]",
  },
  Kaca: {
    badgeBg: "bg-[#E0F2FE]",
    badgeText: "text-[#075985]",
    dot: "bg-[#0284C7]",
    border: "border-[#BAE6FD]",
  },
};

export function formatRupiah(amount: number): string {
  const rounded = Math.round(amount);
  const abs = Math.abs(rounded);
  const formatted = new Intl.NumberFormat("id-ID").format(abs);
  return rounded < 0 ? `-Rp ${formatted}` : `Rp ${formatted}`;
}

export function formatKg(weight: number): string {
  return `${new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  }).format(weight)} kg`;
}

export const INITIAL_NASABAH: Nasabah[] = [
  {
    id: "nsb-1",
    noRekening: "BS-0042",
    username: "hendra",
    nama: "Bpk. Hendra Wijaya",
    alamat: "Jl. Melati No. 14",
    rtRw: "Kel. Sukamaju",
    telepon: "0812-8841-2201",
    saldo: 214700,
    status: "Aktif",
    createdAt: "2026-01-12",
  },
  {
    id: "nsb-2",
    noRekening: "BS-0018",
    username: "ratna",
    nama: "Ibu Ratna Sari",
    alamat: "Jl. Kenanga Blok B2",
    rtRw: "Kel. Sukamaju",
    telepon: "0813-1904-5520",
    saldo: 165000,
    status: "Aktif",
    createdAt: "2026-01-08",
  },
  {
    id: "nsb-3",
    noRekening: "BS-0057",
    username: "ahmad",
    nama: "Bpk. Ahmad Fauzi",
    alamat: "Gg. Masjid No. 7",
    rtRw: "Kel. Mekar",
    telepon: "0856-7712-9034",
    saldo: 92000,
    status: "Aktif",
    createdAt: "2026-02-03",
  },
  {
    id: "nsb-4",
    noRekening: "BS-0031",
    username: "dewi",
    nama: "Ibu Dewi Lestari",
    alamat: "Jl. Melati No. 29",
    rtRw: "Kel. Mekar",
    telepon: "0819-3340-1182",
    saldo: 348250,
    status: "Aktif",
    createdAt: "2026-01-20",
  },
  {
    id: "nsb-5",
    noRekening: "BS-0064",
    username: "joko",
    nama: "Bpk. Joko Susilo",
    alamat: "Jl. Flamboyan No. 3",
    rtRw: "Kel. Harapan",
    telepon: "0878-2219-4405",
    saldo: 0,
    status: "Nonaktif",
    createdAt: "2026-03-11",
  },
];

export const INITIAL_JENIS_SAMPAH: JenisSampah[] = [
  {
    id: "smp-1",
    nama: "Botol Plastik PET Bersih",
    kategori: "Plastik",
    hargaPerKg: 3500,
    isActive: true,
  },
  {
    id: "smp-2",
    nama: "Plastik HD / Tutup Botol",
    kategori: "Plastik",
    hargaPerKg: 4000,
    isActive: true,
  },
  {
    id: "smp-3",
    nama: "Kardus Bekas Kering",
    kategori: "Kertas",
    hargaPerKg: 2000,
    isActive: true,
  },
  {
    id: "smp-4",
    nama: "Kertas HVS / Buku Bekas",
    kategori: "Kertas",
    hargaPerKg: 2500,
    isActive: true,
  },
  {
    id: "smp-5",
    nama: "Kaleng Aluminium Minuman",
    kategori: "Logam",
    hargaPerKg: 12000,
    isActive: true,
  },
  {
    id: "smp-6",
    nama: "Botol Kaca Bening",
    kategori: "Kaca",
    hargaPerKg: 1000,
    isActive: true,
  },
];

export const INITIAL_SETORAN: Setoran[] = [
  {
    id: "TRX-20261201-01",
    nasabahId: "nsb-1",
    nasabahNama: "Bpk. Hendra Wijaya",
    rtRw: "Kel. Sukamaju",
    petugasNama: "Ibu Siti (Admin)",
    tanggal: "2026-12-01 09:15",
    items: [
      {
        jenisSampahId: "smp-1",
        namaSampah: "Botol Plastik PET Bersih",
        kategori: "Plastik",
        beratKg: 4.2,
        hargaSatuan: 3500,
        subtotal: 14700,
      },
    ],
    totalNilai: 14700,
  },
  {
    id: "TRX-20261130-04",
    nasabahId: "nsb-3",
    nasabahNama: "Bpk. Ahmad Fauzi",
    rtRw: "Kel. Mekar",
    petugasNama: "Ibu Siti (Admin)",
    tanggal: "2026-11-30 10:40",
    items: [
      {
        jenisSampahId: "smp-3",
        namaSampah: "Kardus Bekas Kering",
        kategori: "Kertas",
        beratKg: 6.0,
        hargaSatuan: 2000,
        subtotal: 12000,
      },
    ],
    totalNilai: 12000,
  },
  {
    id: "TRX-20261130-02",
    nasabahId: "nsb-4",
    nasabahNama: "Ibu Dewi Lestari",
    rtRw: "Kel. Mekar",
    petugasNama: "Bpk. Rudi (Admin)",
    tanggal: "2026-11-30 09:05",
    items: [
      {
        jenisSampahId: "smp-5",
        namaSampah: "Kaleng Aluminium Minuman",
        kategori: "Logam",
        beratKg: 2.5,
        hargaSatuan: 12000,
        subtotal: 30000,
      },
    ],
    totalNilai: 30000,
  },
  {
    id: "TRX-20261129-03",
    nasabahId: "nsb-1",
    nasabahNama: "Bpk. Hendra Wijaya",
    rtRw: "Kel. Sukamaju",
    petugasNama: "Ibu Siti (Admin)",
    tanggal: "2026-11-29 15:20",
    items: [
      {
        jenisSampahId: "smp-6",
        namaSampah: "Botol Kaca Bening",
        kategori: "Kaca",
        beratKg: 5.0,
        hargaSatuan: 1000,
        subtotal: 5000,
      },
    ],
    totalNilai: 5000,
  },
];

export const INITIAL_PENARIKAN: Penarikan[] = [
  {
    id: "WD-20261201-01",
    nasabahId: "nsb-2",
    nasabahNama: "Ibu Ratna Sari",
    rtRw: "Kel. Sukamaju",
    jumlah: 50000,
    status: "Diajukan",
    tanggal: "2026-12-01 08:50",
  },
  {
    id: "WD-20261129-02",
    nasabahId: "nsb-4",
    nasabahNama: "Ibu Dewi Lestari",
    rtRw: "Kel. Mekar",
    jumlah: 100000,
    status: "Disetujui",
    petugasNama: "Ibu Siti (Admin)",
    tanggal: "2026-11-29 11:10",
  },
];

export const INITIAL_PENJUALAN: PenjualanPengepul[] = [
  {
    id: "PJL-20261128-01",
    tanggal: "2026-11-28 14:00",
    namaPengepul: "CV Berkah Daur Ulang",
    kategori: "Kertas",
    beratKg: 120.0,
    totalNilai: 288000,
    petugasNama: "Ibu Siti (Admin)",
  },
];

export const INITIAL_RIWAYAT_HARGA: RiwayatHarga[] = [
  {
    id: "RH-01",
    jenisSampahId: "smp-1",
    namaSampah: "Botol Plastik PET Bersih",
    hargaLama: 3200,
    hargaBaru: 3500,
    diubahOleh: "Ibu Siti (Admin)",
    tanggal: "2026-11-15 08:30",
  },
  {
    id: "RH-02",
    jenisSampahId: "smp-5",
    namaSampah: "Kaleng Aluminium Minuman",
    hargaLama: 11000,
    hargaBaru: 12000,
    diubahOleh: "Ibu Siti (Admin)",
    tanggal: "2026-11-20 09:00",
  },
];

export function downloadCsv(filename: string, rows: string[][]): void {
  const csvContent = rows
    .map((r) =>
      r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
    )
    .join("\n");
  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export const INITIAL_ADMIN: AdminUser[] = [
  {
    id: "adm-1",
    username: "admin",
    nama: "Ibu Siti Aminah",
    jabatan: "Ketua Pengurus",
    telepon: "0812-1000-2001",
    status: "Aktif",
    createdAt: "2026-01-05",
  },
  {
    id: "adm-2",
    username: "rudi",
    nama: "Bpk. Rudi Hartono",
    jabatan: "Bendahara / Petugas Timbang",
    telepon: "0813-2000-3002",
    status: "Aktif",
    createdAt: "2026-01-05",
  },
];
