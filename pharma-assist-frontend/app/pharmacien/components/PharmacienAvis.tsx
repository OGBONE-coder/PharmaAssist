"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Star, User } from "lucide-react";
import { Avis } from "../types/pharmacien.types";

const FAKE_AVIS: Avis[] = [
  { id: "1", patientEmail: "patient1@exemple.com", note: 5, commentaire: "Très bon accueil, service rapide !", date: "2026-06-28" },
  { id: "2", patientEmail: "patient2@exemple.com", note: 4, commentaire: "Pharmacie bien située, personnel compétent.", date: "2026-06-27" },
  { id: "3", patientEmail: "patient3@exemple.com", note: 3, commentaire: "Attente un peu longue mais service correct.", date: "2026-06-25" },
];

type Props = {
  pharmacieId: string;
};

export default function PharmacienAvis({ pharmacieId }: Props) {
  const [avis, setAvis] = useState<Avis[]>(FAKE_AVIS);

  const renderStars = (note: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star key={i} className={`h-4 w-4 ${i < note ? "fill-amber-500 text-amber-500" : "text-gray-300"}`} />
    ));
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-text-primary">Avis clients</h2>
      <div className="space-y-3">
        {avis.map((a) => (
          <Card key={a.id} className="shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center">
                    <User className="h-4 w-4 text-text-secondary" />
                  </div>
                  <div>
                    <p className="font-medium text-text-primary">{a.patientEmail}</p>
                    <div className="flex items-center gap-1">
                      {renderStars(a.note)}
                      <span className="text-sm text-text-secondary ml-1">({a.note}/5)</span>
                    </div>
                  </div>
                </div>
                <span className="text-sm text-text-secondary">{new Date(a.date).toLocaleDateString()}</span>
              </div>
              <p className="text-text-secondary mt-2">{a.commentaire}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}