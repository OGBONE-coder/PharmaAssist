"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Clock, CalendarDays, ShieldAlert, Plus, Trash2, CalendarX } from "lucide-react";
import { CreneauHoraire } from "../types/pharmacien.types";

const JOURS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
// Ordre d'affichage de la semaine : Lundi → Dimanche
const ORDRE_AFFICHAGE = [1, 2, 3, 4, 5, 6, 0];

// Données fictives
const FAKE_HORAIRES: CreneauHoraire[] = [
  { id: "1", jourSemaine: 1, heureDebut: "08:00", heureFin: "12:00", estGarde: false },
  { id: "2", jourSemaine: 1, heureDebut: "14:00", heureFin: "18:00", estGarde: false },
  { id: "3", jourSemaine: 2, heureDebut: "08:00", heureFin: "12:00", estGarde: false },
  { id: "4", jourSemaine: 2, heureDebut: "14:00", heureFin: "18:00", estGarde: false },
];

type Props = {
  pharmacieId: string;
};

export default function PharmacienHoraires({ pharmacieId }: Props) {
  const [horaires, setHoraires] = useState<CreneauHoraire[]>(FAKE_HORAIRES);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [formData, setFormData] = useState({
    jourSemaine: "1",
    heureDebut: "08:00",
    heureFin: "12:00",
    estGarde: false,
  });

  // ── Statistiques ──
  const joursCouverts = new Set(horaires.map((h) => h.jourSemaine)).size;
  const totalCreneaux = horaires.length;
  const gardesActives = horaires.filter((h) => h.estGarde).length;

  const toggleGarde = (id: string) => {
    setHoraires((prev) =>
      prev.map((h) => (h.id === id ? { ...h, estGarde: !h.estGarde } : h))
    );
  };

  const handleDelete = (id: string) => {
    if (confirm("Supprimer ce créneau ?")) {
      setHoraires((prev) => prev.filter((h) => h.id !== id));
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const newCreneau: CreneauHoraire = {
      id: Date.now().toString(),
      jourSemaine: parseInt(formData.jourSemaine),
      heureDebut: formData.heureDebut,
      heureFin: formData.heureFin,
      estGarde: formData.estGarde,
    };
    setHoraires((prev) => [...prev, newCreneau]);
    setIsAddOpen(false);
    setFormData({ jourSemaine: "1", heureDebut: "08:00", heureFin: "12:00", estGarde: false });
  };

  return (
    <div className="space-y-6">

      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Emploi du temps</h1>
          <p className="text-sm text-text-secondary mt-1">
            Disponibilités et gardes de la pharmacie pour la semaine
          </p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#009E60] hover:bg-[#007a4b] text-white whitespace-nowrap shadow-sm">
              <Plus className="h-4 w-4 mr-2" />
              Ajouter un créneau
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Nouveau créneau</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <Label htmlFor="jour">Jour *</Label>
                <select
                  id="jour"
                  className="w-full border border-border rounded-lg p-2 bg-background text-sm"
                  value={formData.jourSemaine}
                  onChange={(e) => setFormData({ ...formData, jourSemaine: e.target.value })}
                >
                  {ORDRE_AFFICHAGE.map((j) => (
                    <option key={j} value={j}>{JOURS[j]}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="debut">Heure de début *</Label>
                  <Input
                    id="debut"
                    type="time"
                    value={formData.heureDebut}
                    onChange={(e) => setFormData({ ...formData, heureDebut: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="fin">Heure de fin *</Label>
                  <Input
                    id="fin"
                    type="time"
                    value={formData.heureFin}
                    onChange={(e) => setFormData({ ...formData, heureFin: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="flex items-center justify-between border border-border rounded-lg px-3 py-2.5">
                <div>
                  <Label className="text-sm">Créneau de garde</Label>
                  <p className="text-xs text-text-secondary">Pharmacie de garde sur ce créneau</p>
                </div>
                <Switch
                  checked={formData.estGarde}
                  onCheckedChange={(checked) => setFormData({ ...formData, estGarde: checked })}
                />
              </div>
              <Button type="submit" className="w-full bg-[#009E60] hover:bg-[#007a4b] text-white">
                Enregistrer le créneau
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Cartes statistiques */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-border bg-white p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-emerald-50 flex items-center justify-center flex-shrink-0">
            <CalendarDays className="h-5 w-5 text-[#009E60]" />
          </div>
          <div>
            <div className="text-xl font-semibold text-slate-900">{joursCouverts} / 7</div>
            <div className="text-xs text-text-secondary">Jours avec horaires enregistrés</div>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-white p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
            <Clock className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <div className="text-xl font-semibold text-slate-900">{totalCreneaux}</div>
            <div className="text-xs text-text-secondary">Créneaux au total</div>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-white p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-red-50 flex items-center justify-center flex-shrink-0">
            <ShieldAlert className="h-5 w-5 text-red-600" />
          </div>
          <div>
            <div className="text-xl font-semibold text-slate-900">{gardesActives}</div>
            <div className="text-xs text-text-secondary">Créneaux de garde actifs</div>
          </div>
        </div>
      </div>

      {/* Vue hebdomadaire */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ORDRE_AFFICHAGE.map((jour) => {
          const creneauxJour = horaires
            .filter((h) => h.jourSemaine === jour)
            .sort((a, b) => a.heureDebut.localeCompare(b.heureDebut));

          return (
            <Card key={jour} className="shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold flex items-center justify-between">
                  {JOURS[jour]}
                  <span className="text-xs font-normal text-text-secondary">
                    {creneauxJour.length} créneau{creneauxJour.length > 1 ? "x" : ""}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {creneauxJour.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-6 text-text-secondary">
                    <CalendarX className="h-5 w-5 mb-1 text-slate-300" />
                    <span className="text-xs">Fermé</span>
                  </div>
                ) : (
                  creneauxJour.map((h) => (
                    <div
                      key={h.id}
                      className="rounded-lg border border-border p-2.5 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
                          <Clock className="h-3.5 w-3.5 text-text-secondary" />
                          {h.heureDebut} – {h.heureFin}
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0"
                          onClick={() => handleDelete(h.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-red-500" />
                        </Button>
                      </div>
                      <div className="flex items-center justify-between">
                        <Label className="text-xs text-text-secondary">Garde</Label>
                        {h.estGarde ? (
                          <Badge className="bg-red-50 text-red-700 border border-red-200 text-xs">
                            Garde
                          </Badge>
                        ) : (
                          <Switch
                            checked={h.estGarde}
                            onCheckedChange={() => toggleGarde(h.id)}
                          />
                        )}
                      </div>
                      {h.estGarde && (
                        <button
                          onClick={() => toggleGarde(h.id)}
                          className="text-xs text-text-secondary underline underline-offset-2"
                        >
                          Retirer la garde
                        </button>
                      )}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}