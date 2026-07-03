"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { X, LayoutDashboard, Store, Star, MapPin, Pill, MessageCircle, Shield } from "lucide-react";

type SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
};

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const role = user?.role;

  // Fonction pour vérifier si un lien est actif
  const isActive = (href: string) => {
    if (href === "/admin") {
      return pathname === "/admin" && !searchParams.get("tab");
    }
    if (href.startsWith("/admin?tab=")) {
      const tab = href.split("=")[1];
      return pathname === "/admin" && searchParams.get("tab") === tab;
    }
    return pathname === href;
  };

  // Liens principaux (pour tous les utilisateurs connectés)
  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/pharmacies", label: "Pharmacies", icon: MapPin },
    { href: "/medicaments", label: "Médicaments", icon: Pill },
    { href: "/chat", label: "Chat Prévention", icon: MessageCircle },
  ];

  // Liens spécifiques à l'admin (dans la sidebar quand on est sur la page admin)
  const adminItems = [
    { href: "/admin?tab=dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin?tab=pharmacies", label: "Gestion pharmacies", icon: Store },
    { href: "/admin?tab=avis", label: "Avis clients", icon: Star },
  ];

  // Liens admin généraux (super_admin et pharmacy_admin)
  const roleItems = [
    ...(role === "super_admin" ? [{ href: "/admin", label: "Admin (vue globale)", icon: Shield }] : []),
    ...(role === "pharmacy_admin" ? [{ href: "/pharmacien", label: "Espace Pharmacien", icon: Store }] : []),
  ];

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={onClose}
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
        {/* En-tête de la sidebar */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <span className="text-xl font-bold text-text-primary">
            Pharma<span className="text-[#009E60]">Assist</span>
          </span>
          <button
            onClick={onClose}
            className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-6 w-6 text-text-secondary" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          {/* Si on est sur la page admin, on affiche les onglets admin */}
          {pathname === "/admin" ? (
            <>
              {adminItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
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
            </>
          ) : (
            // Sinon, on affiche les liens normaux
            <>
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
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
            </>
          )}

          {/* Liens admin/role (hors page admin) */}
          {pathname !== "/admin" && roleItems.length > 0 && (
            <>
              <div className="my-2 border-t border-border" />
              {roleItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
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
            </>
          )}
        </nav>

        {/* Pied de la sidebar (user info) */}
          {user && (
          <div className="p-4 border-t border-border">
            <Link
              href="/profile"
              onClick={onClose}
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
                    {role?.replace("_", " ") || "Utilisateur"}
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