"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, ShoppingBag, Package, Loader2 } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

// Types
type Medicament = {
  id: string;
  nom: string;
  imageUrl?: string;
  description?: string;
  prix?: number;
  pharmacieId?: string;
  pharmacieNom?: string;
};

type MedicamentAPI = {
  id: string;
  nom: string;
  description: string;
  classeTherapeutique: string;
  conseilsPrise: string;
  imageUrl: string;
  estOtc: boolean;
  posologieStandard: string;
  contreIndications: string;
};

export default function MedicamentsContent() {
  const [search, setSearch] = useState("");
  const [medicaments, setMedicaments] = useState<Medicament[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Récupérer les médicaments depuis l'API
  useEffect(() => {
    const fetchMedicaments = async () => {
      try {
        const res = await fetch("http://localhost:3001/api/medicaments");
        if (!res.ok) throw new Error("Erreur lors du chargement");
        const data: MedicamentAPI[] = await res.json();

        // Transformer les données API en format attendu par le composant
        const formatted = data.map((med) => ({
          id: med.id,
          nom: med.nom,
          imageUrl: med.imageUrl || "/images/placeholder-medicament.png",
          description: med.description || med.classeTherapeutique || "Médicament OTC",
          prix: Math.floor(Math.random() * 10) + 2, // À remplacer par le vrai prix depuis /stocks plus tard
          pharmacieId: "",
          pharmacieNom: "Pharmacie Centrale", // À remplacer par le vrai nom
          estOtc: med.estOtc,
        }));

        setMedicaments(formatted);
      } catch (err) {
        console.error(err);
        setError("Impossible de charger les médicaments.");
      } finally {
        setLoading(false);
      }
    };

    fetchMedicaments();
  }, []);

  const filtered = medicaments.filter((m) =>
    m.nom.toLowerCase().includes(search.toLowerCase()) ||
    (m.description && m.description.toLowerCase().includes(search.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-[#009E60]" />
        <span className="ml-2 text-text-secondary">Chargement des médicaments...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12 text-red-500">
        <p>{error}</p>
        <Button
          onClick={() => window.location.reload()}
          className="mt-4 bg-[#009E60] hover:bg-[#007a4b] text-white"
        >
          Réessayer
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-text-primary">Médicaments OTC</h2>
          <p className="text-base text-text-secondary">
            Retrouvez les médicaments disponibles dans les pharmacies partenaires
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-text-secondary" />
          <Input
            placeholder="Rechercher un médicament..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((med) => (
          <Card key={med.id} className="overflow-hidden hover:shadow-lg transition-shadow">
            <Link href={`/medicaments/${med.id}`}>
              <div className="relative h-48 bg-slate-50">
                {med.imageUrl ? (
                  <Image
                    src={med.imageUrl}
                    alt={med.nom}
                    fill
                    className="object-contain p-4"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/images/placeholder-medicament.png";
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-text-secondary">
                    <Package className="h-12 w-12" />
                  </div>
                )}
              </div>
              <CardContent className="p-4">
                <h3 className="text-lg font-semibold text-text-primary line-clamp-1">
                  {med.nom}
                </h3>
                <p className="text-sm text-text-secondary line-clamp-2 mt-1">
                  {med.description || "Médicament en vente libre"}
                </p>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-lg font-bold text-[#009E60]">
                    {med.prix ? `${med.prix.toFixed(2)} €` : "Prix variable"}
                  </span>
                  <span className="text-xs font-medium text-green-600 bg-green-100 px-2 py-1 rounded-full">
                    ✅ En stock
                  </span>
                </div>
                <p className="text-xs text-text-secondary mt-2">
                  {med.pharmacieNom || "Disponible en pharmacie"}
                </p>
              </CardContent>
              <CardFooter className="p-4 pt-0">
                <Button
                  variant="outline"
                  className="w-full border-[#009E60] text-[#009E60] hover:bg-[#009E60]/10"
                >
                  <ShoppingBag className="h-4 w-4 mr-2" />
                  Voir les pharmacies
                </Button>
              </CardFooter>
            </Link>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12">
          <p className="text-text-secondary">Aucun médicament trouvé.</p>
        </div>
      )}
    </div>
  );
}