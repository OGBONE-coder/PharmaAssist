"use client";

import { useState, useMemo } from "react";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PharmacyFormDialog } from "./PharmacyFormDialog";
import { InvitationsSection } from "./InvitationsSection";

type Pharmacie = {
  id: string;
  nom: string;
  adresse: string;
  telephone: string;
  latitude: number | null;
  longitude: number | null;
  statut: "actif" | "inactif";
  titre?: string;
  description?: string;
  imageUrl?: string;
  adminEmail?: string;
  note?: number;
};

type Invitation = {
  id: string;
  pharmacieId: string;
  email: string;
  token: string;
  expiresAt: string;
  used: boolean;
  pharmacie?: Pharmacie;
};

const FAKE_PHARMACIES: Pharmacie[] = [
  {
    id: "1",
    nom: "Pharmacie Centrale",
    adresse: "123 Av. Libération, Lomé",
    telephone: "+228 12345678",
    latitude: 6.1319,
    longitude: 1.2228,
    statut: "actif",
    titre: "Pharmacie Centrale - Lomé",
    description: "Pharmacie de référence.",
    adminEmail: "pharmacien1@exemple.com",
  },
  {
    id: "2",
    nom: "Pharmacie de la Paix",
    adresse: "45 Rue des Martyrs, Lomé",
    telephone: "+228 87654321",
    latitude: 6.1255,
    longitude: 1.215,
    statut: "inactif",
    adminEmail: "pharmacien2@exemple.com",
  },
  {
    id: "3",
    nom: "Pharmacie Moderne",
    adresse: "67 Blvd 13 Janvier, Lomé",
    telephone: "+228 45678912",
    latitude: 6.141,
    longitude: 1.23,
    statut: "actif",
    adminEmail: "pharmacien3@exemple.com",
  },
  {
    id: "4",
    nom: "Pharmacie du Centre",
    adresse: "2 Rue du Commerce, Atakpamé",
    telephone: "+228 11223344",
    latitude: 7.5333,
    longitude: 1.1333,
    statut: "actif",
    adminEmail: "pharmacien4@exemple.com",
  },
  {
    id: "5",
    nom: "Pharmacie Saint-Jean",
    adresse: "15 Rue de la Santé, Kara",
    telephone: "+228 55667788",
    latitude: 9.5487,
    longitude: 1.1858,
    statut: "actif",
    adminEmail: "pharmacien5@exemple.com",
  },
];

const FAKE_INVITATIONS: Invitation[] = [
  {
    id: "inv1",
    pharmacieId: "2",
    email: "pharmacien2@exemple.com",
    token: "abc123",
    expiresAt: "2026-07-06T00:00:00Z",
    used: false,
  },
  {
    id: "inv2",
    pharmacieId: "3",
    email: "pharmacien3@exemple.com",
    token: "def456",
    expiresAt: "2026-06-20T00:00:00Z",
    used: false,
  },
];

export default function PharmaciesManagement() {
  const [pharmacies, setPharmacies] = useState<Pharmacie[]>(FAKE_PHARMACIES);
  const [invitations, setInvitations] = useState<Invitation[]>(FAKE_INVITATIONS);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return pharmacies;
    const q = searchQuery.toLowerCase();
    return pharmacies.filter(
      (p) =>
        p.nom.toLowerCase().includes(q) ||
        p.adresse.toLowerCase().includes(q) ||
        (p.adminEmail && p.adminEmail.toLowerCase().includes(q))
    );
  }, [pharmacies, searchQuery]);

  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentItems = filtered.slice(startIndex, startIndex + itemsPerPage);

  const handleActivate = (id: string) => {
    setPharmacies((prev) =>
      prev.map((p) => (p.id === id ? { ...p, statut: "actif" } : p))
    );
  };

  const handleAddPharmacy = (newPharmacy: Pharmacie) => {
    setPharmacies((prev) => [...prev, { ...newPharmacy, id: Date.now().toString() }]);
    const newInvitation: Invitation = {
      id: "inv" + Date.now(),
      pharmacieId: newPharmacy.id,
      email: newPharmacy.adminEmail || "",
      token: "token-" + Date.now(),
      expiresAt: new Date(Date.now() + 7 * 86400000).toISOString(),
      used: false,
    };
    setInvitations((prev) => [...prev, newInvitation]);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-text-secondary" />
          <Input
            placeholder="Rechercher par nom, adresse ou email admin..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 py-6 text-base"
          />
        </div>
        <Button onClick={() => setIsDialogOpen(true)} className="bg-[#009E60] text-white px-6 py-6">
          <Plus className="h-5 w-5 mr-2" /> Ajouter
        </Button>
      </div>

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
            {currentItems.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-text-secondary">
                  Aucune pharmacie trouvée.
                </TableCell>
              </TableRow>
            ) : (
              currentItems.map((pharma) => (
                <TableRow key={pharma.id}>
                  <TableCell className="font-medium">{pharma.nom}</TableCell>
                  <TableCell>{pharma.adresse}</TableCell>
                  <TableCell>{pharma.adminEmail || "—"}</TableCell>
                  <TableCell>
                    <Badge className={pharma.statut === "actif" ? "bg-[#009E60] text-white" : "bg-gray-300 text-gray-700"}>
                      {pharma.statut === "actif" ? "✅ Actif" : "⏳ Inactif"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {pharma.statut === "inactif" && (
                      <Button variant="outline" size="sm" onClick={() => handleActivate(pharma.id)} className="border-[#009E60] text-[#009E60]">
                        Activer
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="text-sm text-text-secondary">
          Affichage de {startIndex + 1} à {Math.min(startIndex + itemsPerPage, filtered.length)} sur {filtered.length} pharmacies
        </div>
        <div className="flex items-center gap-2">
          <Select value={String(itemsPerPage)} onValueChange={(v) => { setItemsPerPage(Number(v)); setCurrentPage(1); }}>
            <SelectTrigger className="w-20">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="5">5</SelectItem>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="20">20</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => setCurrentPage(currentPage - 1)}>
            Précédent
          </Button>
          <span className="text-sm text-text-secondary">Page {currentPage} / {totalPages}</span>
          <Button variant="outline" size="sm" disabled={currentPage === totalPages} onClick={() => setCurrentPage(currentPage + 1)}>
            Suivant
          </Button>
        </div>
      </div>

      <InvitationsSection
        invitations={invitations}
        onResend={(id) => alert(`Invitation ${id} renvoyée (simulation)`)}
        onDelete={(id) => setInvitations((prev) => prev.filter((inv) => inv.id !== id))}
        pharmacies={pharmacies}
      />

      <PharmacyFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onSuccess={handleAddPharmacy}
      />
    </div>
  );
}