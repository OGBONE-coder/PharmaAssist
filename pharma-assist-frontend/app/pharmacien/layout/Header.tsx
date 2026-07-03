"use client";

import { useSidebar } from "@/app/admin/contexts/SidebarContext";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import Link from "next/link";
import { Sidebar } from "@/app/pharmacien/layout/Sidebar";

export function Header() {
  const { toggle } = useSidebar();

  return (
    <>
      <header className="sticky top-0 z-30 w-full border-b border-border bg-white dark:bg-slate-900 shadow-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggle}
              className="h-9 w-9 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Ouvrir le menu"
            >
              <Menu className="h-5 w-5" />
            </Button>

            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#009E60] text-white font-bold text-sm">
                P
              </div>
              <span className="text-xl font-bold text-text-primary hidden sm:block">
                Pharma<span className="text-[#009E60]">Assist</span>
              </span>
            </Link>

            <span className="hidden md:block text-base font-medium text-text-secondary border-l border-border pl-3 ml-1">
              Pharmacien
            </span>
          </div>
        </div>
      </header>

      <Sidebar />
    </>
  );
}