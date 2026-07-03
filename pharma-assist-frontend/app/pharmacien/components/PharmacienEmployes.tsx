"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Users,
  UserCog,
  UserCheck,
  Plus,
  Search,
  Mail,
  Calendar,
  Trash2,
  Eye,
  ShieldCheck,
} from "lucide-react";
// Local Employe type defined here to avoid module import errors
type Employe = {
  id: string;
  email: string;
  nom: string;
  prenom: string;
  role: string;
  dateCreation?: string;
};

const FAKE_EMPLOYES: Employe[] = [
  { id: "1", email: "jean@exemple.com", nom: "Dupont", prenom: "Jean", role: "employee", dateCreation: "2026-01-15" },
  { id: "2", email: "marie@exemple.com", nom: "Koffi", prenom: "Marie", role: "assistant", dateCreation: "2026-02-20" },
];

type Props = {
  pharmacieId: string;
};

type RoleFiltre = "Tous" | "employee" | "assistant";

// ─── Couleurs de rôle (mêmes teintes que le reste de l'app) ──────
function roleStyle(role: string) {
  if (role === "assistant") {
    return { label: "Assistant", badge: "bg-purple-50 text-purple-700 border border-purple-200", ring: "ring-purple-100", text: "text-purple-600" };
  }
  return { label: "Employé", badge: "bg-blue-50 text-blue-700 border border-blue-200", ring: "ring-blue-100", text: "text-blue-600" };
}

// ─── Avatar avec initiales ─────────────────────────────────────
function Avatar({ nom, prenom, size = 44 }: { nom: string; prenom: string; size?: number }) {
  const initials = `${prenom[0] ?? ""}${nom[0] ?? ""}`.toUpperCase();
  return (
    <div
      style={{ width: size, height: size }}
      className="rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center flex-shrink-0"
    >
      <span className="text-sm font-semibold text-[#009E60]">{initials}</span>
    </div>
  );
}

export default function PharmacienEmployes({ pharmacieId }: Props) {
  const [employes, setEmployes] = useState<Employe[]>(FAKE_EMPLOYES);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFiltre>("Tous");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selected, setSelected] = useState<Employe | null>(null);
  const [formData, setFormData] = useState({ email: "", nom: "", prenom: "", role: "employee" });

  // ── Statistiques ──
  const total = employes.length;
  const nbEmployes = employes.filter((e) => e.role === "employee").length;
  const nbAssistants = employes.filter((e) => e.role === "assistant").length;

  // ── Filtrage ──
  const filtered = employes.filter((e) => {
    const q = search.toLowerCase();
    const matchSearch =
      e.nom.toLowerCase().includes(q) ||
      e.prenom.toLowerCase().includes(q) ||
      e.email.toLowerCase().includes(q);
    const matchRole = roleFilter === "Tous" || e.role === roleFilter;
    return matchSearch && matchRole;
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const newEmploye: Employe = {
      id: Date.now().toString(),
      ...formData,
      dateCreation: new Date().toISOString().split("T")[0],
    };
    setEmployes((prev) => [...prev, newEmploye]);
    setIsAddOpen(false);
    setFormData({ email: "", nom: "", prenom: "", role: "employee" });
  };

  const handleDelete = (id: string) => {
    if (confirm("Voulez-vous vraiment retirer cet employé ?")) {
      setEmployes((prev) => prev.filter((e) => e.id !== id));
      if (selected?.id === id) setSelected(null);
    }
  };

  return (
    <div className="space-y-6">

      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Équipe</h1>
          <p className="text-sm text-text-secondary mt-1">
            {total} membre{total > 1 ? "s" : ""} · Employés et assistants ayant accès à la pharmacie
          </p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#009E60] hover:bg-[#007a4b] text-white whitespace-nowrap shadow-sm">
              <Plus className="h-4 w-4 mr-2" />
              Ajouter un employé
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Ajouter un employé</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAdd} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="prenom">Prénom *</Label>
                  <Input
                    id="prenom"
                    value={formData.prenom}
                    onChange={(e) => setFormData({ ...formData, prenom: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="nom">Nom *</Label>
                  <Input
                    id="nom"
                    value={formData.nom}
                    onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="role">Rôle</Label>
                <select
                  id="role"
                  className="w-full border border-border rounded-lg p-2 bg-background text-sm"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                >
                  <option value="employee">Employé</option>
                  <option value="assistant">Assistant</option>
                </select>
              </div>
              <Button type="submit" className="w-full bg-[#009E60] hover:bg-[#007a4b] text-white">
                Créer
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Cartes statistiques */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-border bg-white p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-emerald-50 flex items-center justify-center flex-shrink-0">
            <Users className="h-5 w-5 text-[#009E60]" />
          </div>
          <div>
            <div className="text-xl font-semibold text-slate-900">{total}</div>
            <div className="text-xs text-text-secondary">Membres de l'équipe</div>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-white p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
            <UserCheck className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <div className="text-xl font-semibold text-slate-900">{nbEmployes}</div>
            <div className="text-xs text-text-secondary">Employés</div>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-white p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-purple-50 flex items-center justify-center flex-shrink-0">
            <UserCog className="h-5 w-5 text-purple-600" />
          </div>
          <div>
            <div className="text-xl font-semibold text-slate-900">{nbAssistants}</div>
            <div className="text-xs text-text-secondary">Assistants</div>
          </div>
        </div>
      </div>

      {/* Recherche + filtres rôle */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-text-secondary" />
          <Input
            placeholder="Rechercher par nom, prénom ou email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {([
            { key: "Tous", label: "Tous" },
            { key: "employee", label: "Employés" },
            { key: "assistant", label: "Assistants" },
          ] as { key: RoleFiltre; label: string }[]).map((opt) => (
            <button
              key={opt.key}
              onClick={() => setRoleFilter(opt.key)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                roleFilter === opt.key
                  ? "bg-emerald-50 text-[#009E60] border-[#009E60]"
                  : "bg-white text-text-secondary border-border hover:border-slate-300"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grille des employés */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-border rounded-xl text-text-secondary">
          <Users className="h-8 w-8 mx-auto mb-2 text-slate-300" />
          Aucun membre ne correspond à votre recherche.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((e) => {
            const style = roleStyle(e.role);
            return (
              <Card key={e.id} className="shadow-sm hover:shadow-md transition-shadow">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <Avatar nom={e.nom} prenom={e.prenom} />
                      <div>
                        <CardTitle className="text-base font-semibold leading-tight">
                          {e.prenom} {e.nom}
                        </CardTitle>
                        <Badge className={`mt-1 font-medium ${style.badge}`}>{style.label}</Badge>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="text-sm text-text-secondary space-y-1.5">
                  <p className="flex items-center gap-2 truncate">
                    <Mail className="h-3.5 w-3.5 flex-shrink-0" /> {e.email}
                  </p>
                  <p className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 flex-shrink-0" />
                    Ajouté le {new Date(e.dateCreation).toLocaleDateString("fr-FR")}
                  </p>
                  <div className="flex gap-2 pt-3">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => setSelected(e)}
                    >
                      <Eye className="h-3.5 w-3.5 mr-1.5" /> Voir la fiche
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(e.id)}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Fiche détaillée de l'employé sélectionné */}
      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-md">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>Fiche employé</DialogTitle>
              </DialogHeader>
              <div className="flex items-center gap-4 pb-2">
                <Avatar nom={selected.nom} prenom={selected.prenom} size={56} />
                <div>
                  <div className="text-lg font-semibold text-slate-900">
                    {selected.prenom} {selected.nom}
                  </div>
                  <Badge className={`mt-1 font-medium ${roleStyle(selected.role).badge}`}>
                    {roleStyle(selected.role).label}
                  </Badge>
                </div>
              </div>
              <div className="border border-border rounded-lg overflow-hidden">
                {[
                  { icon: Mail, label: "Email", value: selected.email },
                  { icon: Calendar, label: "Ajouté le", value: new Date(selected.dateCreation).toLocaleDateString("fr-FR") },
                  { icon: ShieldCheck, label: "Identifiant", value: selected.id },
                ].map(({ icon: Icon, label, value }, i, arr) => (
                  <div
                    key={label}
                    className={`flex items-center gap-3 px-4 py-3 ${i < arr.length - 1 ? "border-b border-border" : ""} ${i % 2 === 0 ? "bg-slate-50" : "bg-white"}`}
                  >
                    <Icon className="h-4 w-4 text-text-secondary flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-text-secondary">{label}</div>
                      <div className="text-sm font-medium text-slate-900 truncate">{value}</div>
                    </div>
                  </div>
                ))}
              </div>
              <Button
                variant="outline"
                className="w-full text-red-600 border-red-200 hover:bg-red-50"
                onClick={() => handleDelete(selected.id)}
              >
                <Trash2 className="h-4 w-4 mr-2" /> Retirer cet employé
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}