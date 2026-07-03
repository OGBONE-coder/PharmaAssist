"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useSidebar } from "@/app/admin/contexts/SidebarContext";
import { Header } from "@/app/pharmacien/layout/Header";
import { Loader2 } from "lucide-react";

// Import des composants existants
import PharmacienDashboard from "@/app/pharmacien/components/PharmacienDashboard";
import PharmacienStocks from "@/app/pharmacien/components/PharmacienStocks";
import PharmacienHoraires from "@/app/pharmacien/components/PharmacienHoraires";
import PharmacienEmployes from "@/app/pharmacien/components/PharmacienEmployes";
import PharmacienAvis from "@/app/pharmacien/components/PharmacienAvis";

import PharmacienMedicaments from "@/app/pharmacien/components/PharmacienMedicaments";
import PharmacienInteractions from "@/app/pharmacien/components/PharmacienInteractions";

export default function PharmacienPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isOpen, setIsOpen } = useSidebar();
  const [isLoading, setIsLoading] = useState(true);
  const [pharmacieId, setPharmacieId] = useState<string | null>(null);

  const tab = searchParams.get("tab") || "dashboard";

  // Vérification du rôle pharmacy_admin
  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push("/login");
      } else {
        user
          .getIdTokenResult()
          .then((tokenResult) => {
            const role = tokenResult.claims?.role;
            const pId = tokenResult.claims?.pharmacieId;
            console.log("🔍 Pharmacien - Rôle détecté :", role);
            console.log("🔍 Pharmacien - pharmacieId :", pId);
            if (role === "pharmacy_admin" && pId) {
              setPharmacieId(pId as string);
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
      {/* Overlay flou */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-all duration-300 cursor-pointer"
          onClick={() => setIsOpen(false)}
        />
      )}

      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-text-primary mb-6">
          🏥 Espace Pharmacien
        </h1>

        {/* Contenu dynamique selon l'onglet */}
        {tab === "dashboard" && <PharmacienDashboard pharmacieId={pharmacieId!} />}
        {tab === "medicaments" && <PharmacienMedicaments pharmacieId={pharmacieId!} />}
        {tab === "stocks" && <PharmacienStocks pharmacieId={pharmacieId!} />}
        {tab === "horaires" && <PharmacienHoraires pharmacieId={pharmacieId!} />}
        {tab === "interactions" && <PharmacienInteractions pharmacieId={pharmacieId!} />}
        {tab === "employes" && <PharmacienEmployes pharmacieId={pharmacieId!} />}
        {tab === "avis" && <PharmacienAvis pharmacieId={pharmacieId!} />}
      </main>
    </div>
  );
}