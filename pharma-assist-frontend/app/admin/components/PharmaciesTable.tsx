"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Pharmacie } from "../types/admin.types";

type Props = {
  pharmacies: Pharmacie[];
  onActivate: (id: string) => void;
};

export function PharmaciesTable({ pharmacies, onActivate }: Props) {
  if (pharmacies.length === 0) {
    return (
      <div className="text-center py-12 text-text-secondary border border-border rounded-xl">
        Aucune pharmacie trouvée.
      </div>
    );
  }

  return (
    <div className="border border-border rounded-xl overflow-hidden">
      <Table>
        <TableHeader className="bg-slate-50">
          <TableRow>
            <TableHead>Nom</TableHead>
            <TableHead>Adresse</TableHead>
            <TableHead>Admin</TableHead>
            <TableHead>Statut</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {pharmacies.map((pharma) => (
            <TableRow key={pharma.id}>
              <TableCell className="font-medium">{pharma.nom}</TableCell>
              <TableCell>{pharma.adresse}</TableCell>
              <TableCell>{pharma.adminEmail || "—"}</TableCell>
              <TableCell>
                <Badge
                  className={
                    pharma.statut === "actif"
                      ? "bg-[#009E60] text-white"
                      : "bg-gray-300 text-gray-700"
                  }
                >
                  {pharma.statut === "actif" ? "✅ Actif" : "⏳ Inactif"}
                </Badge>
              </TableCell>
              <TableCell>
                {pharma.statut === "inactif" && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onActivate(pharma.id)}
                    className="border-[#009E60] text-[#009E60] hover:bg-[#009E60]/10"
                  >
                    Activer
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}