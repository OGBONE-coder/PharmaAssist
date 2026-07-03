"use client";

import Link from "next/link";
import { MapPin, Phone, Clock } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export type Pharmacie = {
  id: string;
  nom: string;
  adresse: string;
  telephone?: string;
  lat: number;
  lng: number;
  statut: "ouvert" | "ferme" | "garde";
  distance?: number;
  imageUrl?: string;
};

type Props = {
  pharmacies: Pharmacie[];
};

export function PharmaciesList({ pharmacies }: Props) {
  if (pharmacies.length === 0) {
    return (
      <div className="text-center py-8 text-text-secondary">
        Aucune pharmacie trouvée.
      </div>
    );
  }

  const getStatutBadge = (statut: Pharmacie["statut"]) => {
    switch (statut) {
      case "ouvert":
        return <Badge className="bg-[#009E60] text-white hover:bg-[#007a4b]">🟢 Ouvert</Badge>;
      case "garde":
        return <Badge className="bg-[#F59E0B] text-white hover:bg-[#D97706]">🟠 Garde</Badge>;
      case "ferme":
        return <Badge variant="outline" className="text-text-secondary">🔴 Fermé</Badge>;
    }
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {pharmacies.map((pharma) => (
        <Link key={pharma.id} href={`/pharmacies/${pharma.id}`}>
          <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full overflow-hidden">
            {/* Image de la pharmacie */}
            {pharma.imageUrl ? (
              <div className="relative h-40 w-full bg-slate-100">
                <img
                  src={pharma.imageUrl}
                  alt={pharma.nom}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                    const parent = (e.target as HTMLImageElement).parentElement;
                    if (parent) {
                      const fallback = document.createElement('div');
                      fallback.className = 'w-full h-full flex items-center justify-center text-5xl text-text-secondary';
                      fallback.textContent = '🏥';
                      parent.appendChild(fallback);
                    }
                  }}
                />
              </div>
            ) : (
              <div className="h-40 w-full bg-slate-100 flex items-center justify-center text-5xl text-text-secondary">
                🏥
              </div>
            )}
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between">
                <CardTitle className="text-lg font-semibold">{pharma.nom}</CardTitle>
                {getStatutBadge(pharma.statut)}
              </div>
            </CardHeader>
            <CardContent className="pb-2 space-y-1 text-sm text-text-secondary">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#009E60]" />
                <span className="line-clamp-1">{pharma.adresse}</span>
              </div>
              {pharma.telephone && (
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-[#009E60]" />
                  <span>{pharma.telephone}</span>
                </div>
              )}
              {pharma.distance !== undefined && (
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[#009E60]" />
                  <span>À {pharma.distance.toFixed(1)} km</span>
                </div>
              )}
            </CardContent>
            <CardFooter className="pt-2">
              <span className="text-xs text-[#009E60] font-medium">Voir les détails →</span>
            </CardFooter>
          </Card>
        </Link>
      ))}
    </div>
  );
}