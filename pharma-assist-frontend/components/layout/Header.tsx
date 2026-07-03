"use client";

import { useTheme } from "next-themes";
import { Moon, Sun, Menu, X, LogOut, User, Shield, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";

export function Header() {
  const { theme, setTheme } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const handleLogout = async () => {
    await logout();
    window.location.href = "/";
  };

  const role = user?.role;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white font-bold text-sm">
            P
          </div>
          <span className="text-xl font-bold text-text-primary hidden sm:block">
            Pharma<span className="text-primary">Assist</span>
          </span>
        </Link>

        {/* Navigation centrale (pour desktop) */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link href="/dashboard" className="text-text-secondary hover:text-primary transition-colors">
            Dashboard
          </Link>
          <Link href="/pharmacies" className="text-text-secondary hover:text-primary transition-colors">
            Pharmacies
          </Link>
          <Link href="/medicaments" className="text-text-secondary hover:text-primary transition-colors">
            Médicaments
          </Link>
          <Link href="/chat" className="text-text-secondary hover:text-primary transition-colors">
            Chat Prévention
          </Link>

          {/* Liens admin conditionnels */}
          {role === "super_admin" && (
            <Link href="/admin" className="text-text-secondary hover:text-primary transition-colors flex items-center gap-1">
              <Shield className="h-4 w-4" />
              Admin
            </Link>
          )}
          {role === "pharmacy_admin" && (
            <Link href="/pharmacien" className="text-text-secondary hover:text-primary transition-colors flex items-center gap-1">
              <Store className="h-4 w-4" />
              Pharmacien
            </Link>
          )}
        </nav>

        {/* Actions (Mode sombre + Authentification) */}
        <div className="flex items-center gap-2">
          {/* Bouton mode sombre */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="rounded-full h-9 w-9"
            aria-label="Basculer le mode sombre"
          >
            {theme === "dark" ? (
              <Sun className="h-5 w-5 text-yellow-400" />
            ) : (
              <Moon className="h-5 w-5 text-slate-700" />
            )}
          </Button>

          {/* Si l'utilisateur est connecté : afficher son email + déconnexion */}
          {user ? (
            <>
              <div className="hidden md:flex items-center gap-2 text-sm text-text-secondary">
                <User className="h-4 w-4" />
                <span className="font-medium text-text-primary">
                  {user.email}
                </span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleLogout}
                className="rounded-full h-9 w-9 text-text-secondary hover:text-primary hover:bg-primary/10"
                aria-label="Se déconnecter"
              >
                <LogOut className="h-5 w-5" />
              </Button>
            </>
          ) : (
            <Link href="/login" className="hidden md:inline-flex">
              <Button className="bg-primary hover:bg-primary-dark text-white">
                Se connecter
              </Button>
            </Link>
          )}

          {/* Menu mobile (hamburger) */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Menu mobile (déroulant) */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-background p-4 space-y-3">
          <Link href="/dashboard" className="block text-text-primary hover:text-primary transition-colors">
            Dashboard
          </Link>
          <Link href="/pharmacies" className="block text-text-primary hover:text-primary transition-colors">
            Pharmacies
          </Link>
          <Link href="/medicaments" className="block text-text-primary hover:text-primary transition-colors">
            Médicaments
          </Link>
          <Link href="/chat" className="block text-text-primary hover:text-primary transition-colors">
            Chat Prévention
          </Link>

          {/* Liens admin conditionnels (mobile) */}
          {role === "super_admin" && (
            <Link href="/admin" className="block text-text-primary hover:text-primary transition-colors flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Admin
            </Link>
          )}
          {role === "pharmacy_admin" && (
            <Link href="/pharmacien" className="block text-text-primary hover:text-primary transition-colors flex items-center gap-2">
              <Store className="h-4 w-4" />
              Pharmacien
            </Link>
          )}

          {user ? (
            <>
              <div className="flex items-center gap-2 text-sm text-text-secondary py-2">
                <User className="h-4 w-4" />
                <span className="font-medium text-text-primary truncate">
                  {user.email}
                </span>
              </div>
              <Button
                variant="outline"
                className="w-full border-primary/30 text-primary hover:bg-primary/10"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4 mr-2" />
                Déconnexion
              </Button>
            </>
          ) : (
            <Link href="/login" className="w-full">
              <Button className="w-full bg-primary hover:bg-primary-dark text-white">
                Se connecter
              </Button>
            </Link>
          )}
        </div>
      )}
    </header>
  );
}