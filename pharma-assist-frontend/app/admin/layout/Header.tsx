"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useAuth } from "@/contexts/AuthContext";
import { useSidebar } from "@/app/admin/contexts/SidebarContext";
import { Button } from "@/components/ui/button";
import { Menu, Moon, Sun } from "lucide-react";
import Link from "next/link";
import { Sidebar } from "./Sidebar";
import { UserDropdown } from "./UserDropdown";

// Map des routes vers les titres affichés dans le header
const routeTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/pharmacies": "Pharmacies",
  "/medicaments": "Médicaments",
  "/chat": "Chat Prévention",
  "/admin": "Administration",
};

export function Header() {
  const { theme, setTheme } = useTheme();
  const pathname = usePathname();
  const { user } = useAuth();
  const { isOpen, toggle, setIsOpen } = useSidebar();

  // Fermer la sidebar lors du changement de route
  useEffect(() => {
    if (isOpen) toggle();
  }, [pathname]);

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const currentTitle = routeTitles[pathname] || "PharmaAssist";

  // Ne pas afficher le titre "PharmaAssist" sur la page d'accueil
  const showTitle = user && pathname !== "/";

  return (
    <>
      <header className="sticky top-0 z-30 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          {/* Partie gauche : Menu hamburger + Logo + Titre */}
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

            {showTitle && (
              <span className="hidden md:block text-base font-medium text-text-secondary border-l border-border pl-3 ml-1">
                {currentTitle}
              </span>
            )}
          </div>

          {/* Partie droite : Thème + Profil */}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="rounded-full h-9 w-9 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Basculer le mode sombre"
            >
              {theme === "dark" ? (
                <Sun className="h-5 w-5 text-yellow-400" />
              ) : (
                <Moon className="h-5 w-5 text-slate-700" />
              )}
            </Button>

            
          </div>
        </div>
      </header>

      {/* Sidebar (composant séparé) */}
      <Sidebar isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}