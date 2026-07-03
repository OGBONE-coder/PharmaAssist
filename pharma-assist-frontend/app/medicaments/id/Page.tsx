"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, MapPin, Phone, Package, Loader2, ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

type MedicamentDetail = {
  id: string;
  nom: string;
  description: string;
  classeTherapeutique: string;
  conseilsPrise: string;
  imageUrl: string;
  estOtc: boolean;
  posologieStandard: string;
  contreIndications: string;
  stocks: StockItem[];
};

type StockItem = {
  pharmacieId: string;
  nom: string;
  adresse: string;
  telephone: string;
  quantite: number;
  prix: number;
};

export default function MedicamentDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [medicament, setMedicament] = useState<MedicamentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMedicament = async () => {
      try {
        // 1. Récupérer les infos du médicament
        const resMed = await fetch(`http://localhost:3001/api/medicaments/${id}`);
        if (!resMed.ok) throw new Error("Médicament non trouvé");
        const medData = await resMed.json();

        // 2. Récupérer les stocks pour ce médicament
        // On suppose que l'API n'a pas de route directe, on va chercher tous les stocks
        const resStocks = await fetch("http://localhost:3001/api/stocks");
        const stocksData = await resStocks.json();

        type RawStock = {
          medicamentId: string;
          pharmacieId?: string;
          quantite?: number;
          prix?: number;
          Pharmacie?: {
            id?: string;
            nom?: string;
            adresse?: string;
            telephone?: string;
          };
        };

        // Filtrer les stocks correspondant à ce médicament
        const stocks = (stocksData as RawStock[])
          .filter((s) => s.medicamentId === id)
          .map((s) => ({
            pharmacieId: s.Pharmacie?.id ?? s.pharmacieId ?? "",
            nom: s.Pharmacie?.nom ?? "Pharmacie",
            adresse: s.Pharmacie?.adresse ?? "Adresse non disponible",
            telephone: s.Pharmacie?.telephone ?? "Non renseigné",
            quantite: s.quantite ?? 0,
            prix: s.prix ?? 0,
          }));

        setMedicament({
          ...medData,
          stocks,
        });
      } catch (err) {
        console.error(err);
        setError("Impossible de charger les détails du médicament.");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchMedicament();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#009E60]" />
        <span className="ml-2 text-text-secondary">Chargement...</span>
      </div>
    );
  }

  if (error || !medicament) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center flex-col">
        <p className="text-red-500">{error || "Médicament non trouvé"}</p>
        <Button onClick={() => router.back()} className="mt-4">
          Retour
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="container mx-auto max-w-5xl">
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour à la liste
        </Button>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Image */}
          <Card className="overflow-hidden">
            <div className="relative h-80 bg-slate-50">
              {medicament.imageUrl ? (
                <Image
                  src={medicament.imageUrl}
                  alt={medicament.nom}
                  fill
                  className="object-contain p-4"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "/images/placeholder-medicament.png";
                  }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-text-secondary">
                  <Package className="h-24 w-24" />
                </div>
              )}
            </div>
          </Card>

          {/* Détails */}
          <div className="space-y-4">
            <h1 className="text-3xl font-bold text-text-primary">{medicament.nom}</h1>
            <p className="text-text-secondary">{medicament.description}</p>

            {medicament.classeTherapeutique && (
              <p className="text-sm text-text-secondary">
                <span className="font-medium">Classe :</span> {medicament.classeTherapeutique}
              </p>
            )}

            {medicament.conseilsPrise && (
              <div className="bg-[#009E60]/5 p-4 rounded-lg border border-[#009E60]/20">
                <h3 className="font-semibold text-[#009E60]">💡 Conseil de prise</h3>
                <p className="text-text-secondary text-sm">{medicament.conseilsPrise}</p>
              </div>
            )}

            {medicament.posologieStandard && (
              <p className="text-sm text-text-secondary">
                <span className="font-medium">Posologie standard :</span> {medicament.posologieStandard}
              </p>
            )}

            {medicament.contreIndications && (
              <p className="text-sm text-red-500">
                <span className="font-medium">⚠️ Contre-indications :</span> {medicament.contreIndications}
              </p>
            )}

            <div className="border-t border-border pt-4 mt-4">
              <h3 className="font-semibold text-text-primary mb-3">
                📍 Pharmacies disposant de ce produit
              </h3>
              {medicament.stocks.length > 0 ? (
                <div className="space-y-3">
                  {medicament.stocks.map((stock) => (
                    <div
                      key={stock.pharmacieId}
                      className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-border"
                    >
                      <div>
                        <p className="font-medium text-text-primary">{stock.nom}</p>
                        <p className="text-sm text-text-secondary">{stock.adresse}</p>
                        <p className="text-sm text-text-secondary">{stock.telephone}</p>
                        <p className="text-sm text-text-secondary">
                          Stock : {stock.quantite > 0 ? `${stock.quantite} unités` : "Rupture"}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-[#009E60]">
                          {stock.prix.toFixed(2)} €
                        </p>
                        <Link href={`/pharmacies/${stock.pharmacieId}`}>
                          <Button
                            variant="outline"
                            size="sm"
                            className="mt-1 border-[#009E60] text-[#009E60] hover:bg-[#009E60]/10"
                          >
                            <ShoppingBag className="h-3 w-3 mr-1" />
                            Voir
                          </Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-text-secondary">Aucune pharmacie ne dispose de ce produit actuellement.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}