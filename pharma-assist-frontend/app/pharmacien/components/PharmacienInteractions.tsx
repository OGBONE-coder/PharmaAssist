"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Interaction = {
  id: string;
  medicament: string;
  patient: string;
  date: string;
  statut: string;
};

type Props = {
  pharmacieId: string;
};

const INTERACTIONS: Interaction[] = [
  { id: "1", medicament: "Aspirine", patient: "Mme Kouassi", date: "2026-06-28", statut: "Nécessite suivi" },
  { id: "2", medicament: "Metformine", patient: "M. Kossi", date: "2026-06-30", statut: "Validé" },
  { id: "3", medicament: "Ibuprofène", patient: "Mme Adjoa", date: "2026-07-01", statut: "Alerte" },
];

export default function PharmacienInteractions({ pharmacieId }: Props) {
  const [items] = useState<Interaction[]>(INTERACTIONS);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-text-primary">Interactions</h2>
        <p className="text-sm text-text-secondary">Suivi des interactions importantes pour votre pharmacie.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((item) => (
          <Card key={item.id} className="shadow-sm border border-border">
            <CardHeader>
              <CardTitle className="text-lg">{item.medicament}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-text-secondary">
              <div>
                <span className="font-medium text-text-primary">Patient :</span> {item.patient}
              </div>
              <div>
                <span className="font-medium text-text-primary">Date :</span> {item.date}
              </div>
              <Badge className={
                item.statut === "Alerte"
                  ? "bg-red-100 text-red-700"
                  : item.statut === "Nécessite suivi"
                  ? "bg-amber-100 text-amber-700"
                  : "bg-emerald-100 text-emerald-700"
              }>
                {item.statut}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
