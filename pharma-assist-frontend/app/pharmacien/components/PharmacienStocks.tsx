"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Save,
  X,
  Loader2,
  Package,
  AlertTriangle,
  PackageX,
  ImageIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

type Medicament = {
  id: string;
  nom: string;
  description?: string;
  prix: number;
  quantite: number;
  categorie?: string;
  imageUrl?: string;
};

// Données fictives (à remplacer par appel API)
const FAKE_MEDICAMENTS: Medicament[] = [
  { id: "1", nom: "Doliprane 500mg", description: "Antalgique", prix: 2.18, quantite: 45, categorie: "Antalgique" },
  { id: "2", nom: "Advil 400mg", description: "Anti-inflammatoire", prix: 3.45, quantite: 12, categorie: "AINS" },
  { id: "3", nom: "Spasfon 80mg", description: "Antispasmodique", prix: 4.20, quantite: 8, categorie: "Spasmodique" },
  { id: "4", nom: "Efferalgan 500mg", description: "Antalgique", prix: 2.50, quantite: 3, categorie: "Antalgique" },
  { id: "5", nom: "Smecta 10 sachets", description: "Antidiarrhéique", prix: 5.90, quantite: 0, categorie: "Digestif" },
];

type Props = {
  pharmacieId: string;
};

type StatutFiltre = "Tous" | "En stock" | "Stock bas" | "Rupture";

// ─── Statut de stock (couleurs déjà en place, factorisées) ───────
function getStatut(quantite: number): { label: StatutFiltre; badge: string; dot: string } {
  if (quantite === 0) return { label: "Rupture", badge: "bg-red-50 text-red-700 border border-red-200", dot: "bg-red-500" };
  if (quantite <= 5) return { label: "Stock bas", badge: "bg-amber-50 text-amber-700 border border-amber-200", dot: "bg-amber-500" };
  return { label: "En stock", badge: "bg-emerald-50 text-emerald-700 border border-emerald-200", dot: "bg-emerald-500" };
}

// ─── Pastille avec initiales, en l'absence d'image ────────────────
function MedIcon({ nom, imageUrl }: { nom: string; imageUrl?: string }) {
  const initials = nom.split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase();
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={nom}
        className="h-10 w-10 rounded-lg object-cover border border-border flex-shrink-0"
      />
    );
  }
  return (
    <div className="h-10 w-10 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center flex-shrink-0">
      <span className="text-xs font-semibold text-[#009E60]">{initials}</span>
    </div>
  );
}

export default function PharmacienStocks({ pharmacieId }: Props) {
  const [medicaments, setMedicaments] = useState<Medicament[]>(FAKE_MEDICAMENTS);
  const [search, setSearch] = useState("");
  const [statutFilter, setStatutFilter] = useState<StatutFiltre>("Tous");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<Partial<Medicament>>({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    nom: "",
    description: "",
    prix: "",
    quantite: "",
    categorie: "",
    imageUrl: "",
  });
  const [loading, setLoading] = useState(false);

  // ── Statistiques ──
  const total = medicaments.length;
  const enRupture = medicaments.filter((m) => m.quantite === 0).length;
  const stockBas = medicaments.filter((m) => m.quantite > 0 && m.quantite <= 5).length;
  const valeurStock = medicaments.reduce((sum, m) => sum + m.prix * m.quantite, 0);

  // ── Filtrage puis tri par gravité de stock (quantité croissante) ──
  const filtered = medicaments
    .filter((m) => {
      const matchSearch =
        m.nom.toLowerCase().includes(search.toLowerCase()) ||
        (m.categorie && m.categorie.toLowerCase().includes(search.toLowerCase()));
      const matchStatut = statutFilter === "Tous" || getStatut(m.quantite).label === statutFilter;
      return matchSearch && matchStatut;
    })
    .sort((a, b) => a.quantite - b.quantite);

  const startEdit = (medicament: Medicament) => {
    setEditingId(medicament.id);
    setEditData({ quantite: medicament.quantite, prix: medicament.prix });
  };

  const saveEdit = (id: string) => {
    setMedicaments((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, quantite: editData.quantite!, prix: editData.prix! } : m
      )
    );
    setEditingId(null);
    setEditData({});
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditData({});
  };

  const handleDelete = (id: string) => {
    if (confirm("Voulez-vous vraiment supprimer ce médicament ?")) {
      setMedicaments((prev) => prev.filter((m) => m.id !== id));
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    const newMed: Medicament = {
      id: Date.now().toString(),
      nom: formData.nom,
      description: formData.description || undefined,
      prix: parseFloat(formData.prix) || 0,
      quantite: parseInt(formData.quantite) || 0,
      categorie: formData.categorie || undefined,
      imageUrl: formData.imageUrl || undefined,
    };
    setMedicaments((prev) => [...prev, newMed]);
    setFormData({ nom: "", description: "", prix: "", quantite: "", categorie: "", imageUrl: "" });
    setIsModalOpen(false);
    setLoading(false);
  };

  return (
    <div className="space-y-6">

      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Gestion des stocks</h1>
          <p className="text-sm text-text-secondary mt-1">
            {total} médicaments référencés · Valeur totale du stock : {valeurStock.toFixed(2)} €
          </p>
        </div>
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#009E60] hover:bg-[#007a4b] text-white whitespace-nowrap shadow-sm">
              <Plus className="h-4 w-4 mr-2" />
              Ajouter un médicament
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Ajouter un médicament</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <Label htmlFor="nom">Nom *</Label>
                <Input
                  id="nom"
                  value={formData.nom}
                  onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="prix">Prix (€) *</Label>
                  <Input
                    id="prix"
                    type="number"
                    step="0.01"
                    value={formData.prix}
                    onChange={(e) => setFormData({ ...formData, prix: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="quantite">Quantité *</Label>
                  <Input
                    id="quantite"
                    type="number"
                    value={formData.quantite}
                    onChange={(e) => setFormData({ ...formData, quantite: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="categorie">Catégorie</Label>
                <Input
                  id="categorie"
                  value={formData.categorie}
                  onChange={(e) => setFormData({ ...formData, categorie: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="imageUrl">URL de l&apos;image</Label>
                <Input
                  id="imageUrl"
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                />
              </div>
              <Button type="submit" className="w-full bg-[#009E60] hover:bg-[#007a4b] text-white" disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Ajouter"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Cartes statistiques */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-border bg-white p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-emerald-50 flex items-center justify-center flex-shrink-0">
            <Package className="h-5 w-5 text-[#009E60]" />
          </div>
          <div>
            <div className="text-xl font-semibold text-slate-900">{total}</div>
            <div className="text-xs text-text-secondary">Médicaments en catalogue</div>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-white p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-amber-50 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
          </div>
          <div>
            <div className="text-xl font-semibold text-slate-900">{stockBas}</div>
            <div className="text-xs text-text-secondary">En stock bas (≤ 5 unités)</div>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-white p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-red-50 flex items-center justify-center flex-shrink-0">
            <PackageX className="h-5 w-5 text-red-600" />
          </div>
          <div>
            <div className="text-xl font-semibold text-slate-900">{enRupture}</div>
            <div className="text-xs text-text-secondary">En rupture de stock</div>
          </div>
        </div>
      </div>

      {/* Barre de recherche + filtres statut */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-text-secondary" />
          <Input
            placeholder="Rechercher par nom ou catégorie..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {(["Tous", "En stock", "Stock bas", "Rupture"] as StatutFiltre[]).map((statut) => (
            <button
              key={statut}
              onClick={() => setStatutFilter(statut)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                statutFilter === statut
                  ? "bg-emerald-50 text-[#009E60] border-[#009E60]"
                  : "bg-white text-text-secondary border-border hover:border-slate-300"
              }`}
            >
              {statut}
            </button>
          ))}
        </div>
      </div>

      {/* Tableau des stocks */}
      <div className="border border-border rounded-xl overflow-hidden bg-white">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead>Médicament</TableHead>
              <TableHead>Catégorie</TableHead>
              <TableHead>Prix (€)</TableHead>
              <TableHead>Quantité</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-text-secondary">
                  <Package className="h-8 w-8 mx-auto mb-2 text-slate-300" />
                  Aucun médicament ne correspond à votre recherche.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((med) => {
                const statut = getStatut(med.quantite);
                return (
                  <TableRow key={med.id} className="hover:bg-slate-50/60 transition-colors">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <MedIcon nom={med.nom} imageUrl={med.imageUrl} />
                        <div>
                          <div className="font-medium text-slate-900">{med.nom}</div>
                          {med.description && (
                            <div className="text-xs text-text-secondary">{med.description}</div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-text-secondary">{med.categorie || "—"}</TableCell>
                    <TableCell>
                      {editingId === med.id ? (
                        <Input
                          type="number"
                          step="0.01"
                          value={editData.prix}
                          onChange={(e) => setEditData({ ...editData, prix: parseFloat(e.target.value) || 0 })}
                          className="w-24"
                        />
                      ) : (
                        <span className="font-medium text-slate-900">{med.prix.toFixed(2)} €</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {editingId === med.id ? (
                        <Input
                          type="number"
                          value={editData.quantite}
                          onChange={(e) => setEditData({ ...editData, quantite: parseInt(e.target.value) || 0 })}
                          className="w-20"
                        />
                      ) : (
                        med.quantite
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge className={`gap-1.5 font-medium ${statut.badge}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${statut.dot}`} />
                        {statut.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {editingId === med.id ? (
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="sm" onClick={() => saveEdit(med.id)}>
                            <Save className="h-4 w-4 text-[#009E60]" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={cancelEdit}>
                            <X className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="sm" onClick={() => startEdit(med)}>
                            <Edit className="h-4 w-4 text-text-secondary" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDelete(med.id)}>
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}