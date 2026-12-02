import Link from "next/link";
import { Scale, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAFC] px-4 text-center">
      <div className="w-14 h-14 rounded-2xl bg-[#0F223D] text-white flex items-center justify-center mb-6">
        <Scale className="w-7 h-7" />
      </div>
      <h1 className="text-3xl font-extrabold text-[#0F223D] tracking-tight">
        Halaman Tidak Ditemukan
      </h1>
      <p className="mt-2 text-base text-[#475569] max-w-md">
        Alamat yang Anda buka tidak tersedia di aplikasi SIPBS. Silakan kembali
        ke halaman utama.
      </p>
      <Link
        href="/"
        className="mt-6 min-h-[48px] px-6 py-3 rounded-xl bg-[#0F223D] hover:bg-[#173258] text-white font-bold inline-flex items-center gap-2 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Kembali ke Beranda</span>
      </Link>
    </div>
  );
}
