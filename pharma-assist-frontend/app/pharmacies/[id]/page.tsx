"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, MapPin, Phone, Star, Pill } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

type Pharmacie = {
  id: string;
  nom: string;
  adresse: string;
  telephone?: string;
  lat: number;
  lng: number;
  statut: "ouvert" | "ferme" | "garde";
  description?: string;
  note?: number;
};

type Produit = {
  id: string;
  nom: string;
  prix: number;
  image?: string;
};

// Données fictives
const FAKE_PHARMACIES: Pharmacie[] = [
  { id: "1", nom: "Pharmacie Centrale", adresse: "123 Av. Libération", telephone: "+228 12345678", lat: 6.1319, lng: 1.2228, statut: "ouvert", description: "Pharmacie de référence à Lomé.", note: 4.5 },
  { id: "2", nom: "Pharmacie de la Paix", adresse: "45 Rue des Martyrs", telephone: "+228 87654321", lat: 6.1255, lng: 1.215, statut: "garde", description: "Service de garde 24h/24.", note: 4.2 },
  { id: "3", nom: "Pharmacie Moderne", adresse: "67 Blvd 13 Janvier", telephone: "+228 45678912", lat: 6.141, lng: 1.23, statut: "ferme", description: "Pharmacie moderne avec livraison.", note: 4.0 },
  { id: "4", nom: "Pharmacie du Centre", adresse: "2 Rue du Commerce", telephone: "+228 11223344", lat: 6.119, lng: 1.218, statut: "ouvert", description: "En centre-ville.", note: 4.7 },
  { id: "5", nom: "Pharmacie Saint-Jean", adresse: "15 Rue de la Santé", telephone: "+228 55667788", lat: 6.135, lng: 1.225, statut: "garde", description: "Spécialisée en homéopathie.", note: 4.3 },
  { id: "6", nom: "Pharmacie de la Gare", adresse: "8 Place de la Gare", telephone: "+228 99887766", lat: 6.115, lng: 1.195, statut: "ferme", description: "Près de la gare.", note: 3.8 },
];

const FAKE_PRODUITS: Record<string, Produit[]> = {
  "1": [{ id: "p1", nom: "Doliprane 500mg", prix: 2.18 }, { id: "p2", nom: "Spasfon 80mg", prix: 3.45 }],
  "2": [{ id: "p4", nom: "Smecta 10 sachets", prix: 5.90 }],
  "3": [{ id: "p6", nom: "Paracétamol 1000mg", prix: 1.99 }, { id: "p7", nom: "Ibuprofène 200mg", prix: 2.50 }],
  "4": [{ id: "p8", nom: "Dafalgan 500mg", prix: 2.30 }],
  "5": [{ id: "p10", nom: "Oscillococcinum", prix: 9.90 }],
  "6": [{ id: "p12", nom: "Vitamine C", prix: 3.20 }, { id: "p13", nom: "Magnésium B6", prix: 4.50 }],
};

export default function PharmacieDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [pharmacie, setPharmacie] = useState<Pharmacie | null>(null);
  const [produits, setProduits] = useState<Produit[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const found = FAKE_PHARMACIES.find((p) => p.id === id);
    if (found) {
      setPharmacie(found);
      setProduits(FAKE_PRODUITS[id as string] || []);
    }
    setLoading(false);
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#009E60]" />
      </div>
    );
  }

  if (!pharmacie) {
    return (
      <div className="min-h-screen flex items-center justify-center flex-col">
        <p className="text-red-500">Pharmacie non trouvée</p>
        <Button onClick={() => router.back()} className="mt-4">Retour</Button>
      </div>
    );
  }

  const getStatutBadge = (statut: Pharmacie["statut"]) => {
    switch (statut) {
      case "ouvert":
        return <Badge className="bg-[#009E60] text-white">🟢 Ouvert</Badge>;
      case "garde":
        return <Badge className="bg-[#F59E0B] text-white">🟠 Garde</Badge>;
      case "ferme":
        return <Badge variant="outline">🔴 Fermé</Badge>;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8 max-w-4xl">
        <Button variant="ghost" onClick={() => router.back()} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" /> Retour
        </Button>
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-3xl font-bold text-text-primary">{pharmacie.nom}</CardTitle>
                <div className="flex items-center gap-2 mt-2">
                  {getStatutBadge(pharmacie.statut)}
                  {pharmacie.note && (
                    <span className="flex items-center gap-1 text-sm text-amber-500">
                      <Star className="h-4 w-4 fill-amber-500" /> {pharmacie.note}
                    </span>
                  )}
                </div>
              </div>
              <Button
                variant="outline"
                className="border-[#009E60] text-[#009E60] hover:bg-[#009E60]/10"
                onClick={() => window.open(`https://www.google.com/maps/dir/${pharmacie.lat},${pharmacie.lng}/${pharmacie.lat},${pharmacie.lng}`, "_blank")}
              >
                🗺️ Itinéraire
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col gap-2 text-text-secondary">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-[#009E60]" /> <span>{pharmacie.adresse}</span>
              </div>
              {pharmacie.telephone && (
                <div className="flex items-center gap-2">
                  <Phone className="h-5 w-5 text-[#009E60]" /> <span>{pharmacie.telephone}</span>
                </div>
              )}
            </div>
            {pharmacie.description && (
              <p className="text-text-secondary border-t pt-4 mt-2">{pharmacie.description}</p>
            )}
          </CardContent>
        </Card>
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-text-primary">Produits disponibles</h2>
          {produits.length === 0 ? (
            <p className="text-text-secondary">Aucun produit disponible pour le moment.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {produits.map((produit) => (
                <Card key={produit.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-[#009E60]/10 flex items-center justify-center">
                        <Pill className="h-5 w-5 text-[#009E60]" />
                      </div>
                      <p className="font-medium text-text-primary">{produit.nom}</p>
                    </div>
                    <span className="text-lg font-bold text-[#009E60]">{produit.prix.toFixed(2)} €</span>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}