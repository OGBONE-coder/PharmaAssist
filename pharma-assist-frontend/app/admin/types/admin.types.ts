export type Pharmacie = {
  id: string;
  nom: string;
  adresse: string;
  telephone: string;
  latitude: number | null;
  longitude: number | null;
  statut: "actif" | "inactif";
  titre?: string;
  description?: string;
  imageUrl?: string;      // URL générée après upload
  imageFile?: File;       // Fichier temporaire pour l'upload
  adminEmail?: string;
  note?: number;
};

export type Invitation = {
  id: string;
  pharmacieId: string;
  email: string;
  token: string;
  expiresAt: string;
  used: boolean;
  pharmacie?: Pharmacie;
};

export type InvitationStatus = "all" | "pending" | "expired" | "used";