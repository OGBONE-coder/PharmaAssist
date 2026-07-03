"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useSidebar } from "@/app/admin/contexts/SidebarContext";
import { X, LayoutDashboard, Pill, MapPin, Shield, Star, AlertTriangle, Package } from "lucide-react";

export function Sidebar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { isOpen, setIsOpen } = useSidebar();
  const close = () => setIsOpen(false);

  const isActive = (href: string) => {
    if (href.includes("?")) {
      const [path, query] = href.split("?");
      return pathname === path && searchParams.toString() === query;
    }
    return pathname === href;
  };

  const pharmacienItems = [
    { href: "/pharmacien?tab=dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/pharmacien?tab=medicaments", label: "Médicaments", icon: Package },      // ← NOUVEAU
    { href: "/pharmacien?tab=stocks", label: "Stocks", icon: Pill },
    { href: "/pharmacien?tab=horaires", label: "Horaires", icon: MapPin },
    { href: "/pharmacien?tab=interactions", label: "Interactions", icon: AlertTriangle }, // ← NOUVEAU
    { href: "/pharmacien?tab=employes", label: "Employés", icon: Shield },
    { href: "/pharmacien?tab=avis", label: "Avis", icon: Star },
  ];

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={close}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
          fixed top-0 left-0 z-50 h-full w-72 bg-white dark:bg-slate-900 shadow-2xl
          transform transition-transform duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          flex flex-col
        `}
      >
        {/* En-tête */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <span className="text-xl font-bold text-text-primary">
            Pharma<span className="text-[#009E60]">Assist</span>
          </span>
          <button
            onClick={close}
            className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-6 w-6 text-text-secondary" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          {pharmacienItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={close}
              className={`
                flex items-center gap-3 px-4 py-3 rounded-lg text-base font-medium transition-colors
                ${isActive(item.href)
                  ? "bg-[#009E60] text-white"
                  : "text-text-secondary hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-text-primary"
                }
              `}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Pied */}
        {user && (
          <div className="p-4 border-t border-border">
            <Link
              href="/profile"
              onClick={close}
              className="block rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <div className="flex items-center gap-3 p-2">
                <div className="h-10 w-10 rounded-full bg-[#009E60]/20 flex items-center justify-center text-[#009E60] font-bold">
                  {user.email?.charAt(0).toUpperCase() || "U"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text-primary truncate">
                    {user.displayName || user.email}
                  </p>
                  <p className="text-xs text-text-secondary capitalize">
                    {user.role?.replace("_", " ") || "Utilisateur"}
                  </p>
                </div>
              </div>
            </Link>
          </div>
        )}
      </div>
    </>
  );
}