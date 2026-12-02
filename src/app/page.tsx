"use client";

import React from "react";
import dynamic from "next/dynamic";
import { useSipbs } from "@/lib/sipbs-store";
import { LoginView } from "@/components/LoginView";

const AdminPortal = dynamic(
  () => import("@/components/AdminPortal").then((m) => m.AdminPortal),
  {
    loading: () => (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] text-[#0F223D] font-bold">
        Memuat Panel Pengurus...
      </div>
    ),
  }
);

const NasabahPortal = dynamic(
  () => import("@/components/NasabahPortal").then((m) => m.NasabahPortal),
  {
    loading: () => (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] text-[#0F223D] font-bold">
        Memuat Portal Nasabah...
      </div>
    ),
  }
);

export default function HomePage() {
  const { session } = useSipbs();

  if (!session) {
    return <LoginView />;
  }

  if (session.role === "admin") {
    return <AdminPortal />;
  }

  return <NasabahPortal />;
}
