"use client";

import React from "react";
import {
  LayoutDashboard,
  Users,
  ArrowLeftRight,
  FileBarChart2,
  LogOut,
  Wallet,
  History,
  Banknote,
  UserCheck,
  Scale,
} from "lucide-react";
import { useSipbs } from "@/lib/sipbs-store";

export type AdminTab = "dashboard" | "master" | "transaksi" | "laporan";
export type NasabahTab = "saldo" | "riwayat" | "tarik" | "profil";

interface AppShellProps {
  activeTab: AdminTab | NasabahTab;
  onTabChange: (tab: any) => void;
  children: React.ReactNode;
}

export function AppShell({
  activeTab,
  onTabChange,
  children,
}: AppShellProps) {
  const { session, logout, penarikanList } = useSipbs();
  const isAdmin = session?.role === "admin";
  const pendingCount = penarikanList.filter(
    (p) => p.status === "Diajukan"
  ).length;

  const adminNav: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: <LayoutDashboard className="w-5 h-5" />,
    },
    {
      id: "master",
      label: "Data Master",
      icon: <Users className="w-5 h-5" />,
    },
    {
      id: "transaksi",
      label: "Transaksi",
      icon: <ArrowLeftRight className="w-5 h-5" />,
    },
    {
      id: "laporan",
      label: "Laporan",
      icon: <FileBarChart2 className="w-5 h-5" />,
    },
  ];

  const nasabahNav: { id: NasabahTab; label: string; icon: React.ReactNode }[] =
    [
      { id: "saldo", label: "Saldo", icon: <Wallet className="w-5 h-5" /> },
      { id: "riwayat", label: "Riwayat", icon: <History className="w-5 h-5" /> },
      {
        id: "tarik",
        label: "Tarik Saldo",
        icon: <Banknote className="w-5 h-5" />,
      },
      { id: "profil", label: "Profil", icon: <UserCheck className="w-5 h-5" /> },
    ];

  const navItems = isAdmin ? adminNav : nasabahNav;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      {/* Enamel Navy Top Bar (Wayfinding Transit Jabodetabek) */}
      <header className="sticky top-0 z-30 bg-[#0F223D] text-white border-b-2 border-[#0284C7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[76px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-[#0284C7] flex items-center justify-center shrink-0">
              <Scale className="w-5 h-5 text-white" />
            </div>
            <div className="truncate">
              <span className="font-extrabold tracking-tight text-lg sm:text-xl block leading-tight">
                SIPBS
              </span>
              <span className="text-xs text-[#BAE6FD] font-medium block truncate">
                {isAdmin ? "Panel Pengurus Bank Sampah" : "Portal Tabungan Warga"}
              </span>
            </div>
          </div>

          {/* Desktop 4-Menu Navigation */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-2"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`min-h-[44px] px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer ${
                    active
                      ? "bg-[#0284C7] text-white"
                      : "text-[#CBD5E1] hover:bg-[#173258] hover:text-white"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {isAdmin && item.id === "transaksi" && pendingCount > 0 && (
                    <span className="ml-1 px-2 py-0.5 text-xs rounded-full bg-[#F59E0B] text-[#0F223D] font-extrabold">
                      {pendingCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* User & Logout */}
          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline-block text-sm font-semibold text-[#E2E8F0]">
              {session?.name}
            </span>
            <button
              type="button"
              onClick={logout}
              className="min-h-[44px] px-3.5 py-2 rounded-lg bg-[#173258] hover:bg-[#1E4070] text-white text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
              title="Keluar dari akun"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-10">
        {children}
      </main>

      {/* Mobile Bottom Navigation (4 items max) */}
      <nav
        aria-label="Navigasi mobile"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0F223D] border-t-2 border-[#0284C7] px-2 py-1.5 grid grid-cols-4 gap-1"
      >
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`min-h-[48px] rounded-lg flex flex-col items-center justify-center gap-1 text-xs font-bold transition-colors relative cursor-pointer ${
                active
                  ? "bg-[#0284C7] text-white"
                  : "text-[#CBD5E1] hover:text-white"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
              {isAdmin && item.id === "transaksi" && pendingCount > 0 && (
                <span className="absolute top-1 right-2 w-4 h-4 rounded-full bg-[#F59E0B] text-[#0F223D] text-[10px] font-extrabold flex items-center justify-center">
                  {pendingCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
