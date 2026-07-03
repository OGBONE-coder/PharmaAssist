"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useSidebar } from "@/app/admin/contexts/SidebarContext";
import { Header } from "@/app/admin/layout/Header";
import { Loader2 } from "lucide-react";
import AdminDashboard from "@/app/admin/components/AdminDashboard";
import PharmaciesManagement from "@/app/admin/components/PharmaciesManagement";
// import AvisManagement from "./components/AvisManagement"; // (à venir)

export default function AdminPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isOpen, setIsOpen } = useSidebar(); // ← Récupérer setIsOpen
  const [isLoading, setIsLoading] = useState(true);

  const tab = searchParams.get("tab") || "dashboard";

  // Vérification du rôle super_admin
  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push("/login");
      } else {
        user
          .getIdTokenResult()
          .then((tokenResult) => {
            const role = tokenResult.claims?.role;
            console.log("🔍 Admin - Rôle détecté :", role);
            if (role === "super_admin") {
              setIsLoading(false);
            } else {
              router.push("/dashboard");
            }
          })
          .catch(() => router.push("/dashboard"));
      }
    }
  }, [user, loading, router]);

  if (loading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#009E60]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* === OVERLAY FLUO TRANSLUCIDE AVEC FERMETURE AU CLIC === */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-all duration-300 cursor-pointer"
          onClick={() => setIsOpen(false)} // ← Ferme le sidebar au clic
        />
      )}

      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-text-primary mb-6">
          Administration PharmaAssist
        </h1>

        {/* Contenu dynamique selon l'onglet */}
        {tab === "dashboard" && <AdminDashboard />}
        {tab === "pharmacies" && <PharmaciesManagement />}
        {tab === "avis" && (
          <div className="text-center py-12 text-text-secondary">
            <p>Module Avis clients (à venir)</p>
          </div>
        )}
      </main>
    </div>
  );
}