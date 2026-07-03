"use client";

import { useState, useMemo } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Invitation, Pharmacie, InvitationStatus } from "@/app/admin/types/admin.types";

type Props = {
  invitations: Invitation[];
  pharmacies: Pharmacie[];
  onResend: (id: string) => void;
  onDelete: (id: string) => void;
};

export function InvitationsSection({ invitations, pharmacies, onResend, onDelete }: Props) {
  const [statusFilter, setStatusFilter] = useState<InvitationStatus>("all");

  const filteredInvitations = useMemo(() => {
    const now = new Date();
    let filtered = invitations;

    if (statusFilter === "pending") {
      filtered = invitations.filter((inv) => !inv.used && new Date(inv.expiresAt) > now);
    } else if (statusFilter === "expired") {
      filtered = invitations.filter((inv) => !inv.used && new Date(inv.expiresAt) <= now);
    } else if (statusFilter === "used") {
      filtered = invitations.filter((inv) => inv.used);
    }
    return filtered;
  }, [invitations, statusFilter]);

  const getStatusLabel = (inv: Invitation): string => {
    const now = new Date();
    if (inv.used) return "✅ Confirmée";
    if (new Date(inv.expiresAt) > now) return "⏳ En attente";
    return "❌ Expirée";
  };

  const getStatusColor = (inv: Invitation): string => {
    const now = new Date();
    if (inv.used) return "bg-green-100 text-green-700";
    if (new Date(inv.expiresAt) > now) return "bg-amber-100 text-amber-700";
    return "bg-red-100 text-red-700";
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h3 className="text-lg font-semibold text-text-primary">Invitations</h3>
        <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val as InvitationStatus)}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Filtrer par statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes</SelectItem>
            <SelectItem value="pending">En attente</SelectItem>
            <SelectItem value="expired">Expirées</SelectItem>
            <SelectItem value="used">Confirmées</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filteredInvitations.length === 0 ? (
        <p className="text-text-secondary text-sm">Aucune invitation dans cette catégorie.</p>
      ) : (
        <div className="border border-border rounded-xl overflow-hidden">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Pharmacie</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Expiration</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInvitations.map((inv) => {
                const pharma = pharmacies.find((p) => p.id === inv.pharmacieId);
                return (
                  <TableRow key={inv.id}>
                    <TableCell>{inv.email}</TableCell>
                    <TableCell>{pharma?.nom || "—"}</TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(inv)}>
                        {getStatusLabel(inv)}
                      </Badge>
                    </TableCell>
                    <TableCell>{new Date(inv.expiresAt).toLocaleDateString()}</TableCell>
                    <TableCell>
                      {!inv.used && new Date(inv.expiresAt) > new Date() && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onResend(inv.id)}
                          className="text-[#009E60] hover:bg-[#009E60]/10"
                        >
                          Renvoyer
                        </Button>
                      )}
                      {!inv.used && new Date(inv.expiresAt) <= new Date() && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onDelete(inv.id)}
                          className="text-red-500 hover:bg-red-50"
                        >
                          Supprimer
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}