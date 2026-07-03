"use client";

import { useState, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Upload, X } from "lucide-react";
import Image from "next/image";
import { Pharmacie } from "../types/admin.types";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: (pharmacy: Pharmacie) => void;
};

export function PharmacyFormDialog({ open, onOpenChange, onSuccess }: Props) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    nom: "",
    adresse: "",
    telephone: "",
    latitude: "",
    longitude: "",
    emailAdmin: "",
    titre: "",
    description: "",
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          setImagePreview(ev.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    let uploadedImageUrl = "";
    if (imageFile) {
      uploadedImageUrl = imagePreview || "";
    }

    const newPharmacy: Pharmacie = {
      id: "",
      nom: formData.nom,
      adresse: formData.adresse,
      telephone: formData.telephone,
      latitude: parseFloat(formData.latitude) || null,
      longitude: parseFloat(formData.longitude) || null,
      statut: "inactif",
      titre: formData.titre || formData.nom,
      description: formData.description || "",
      imageUrl: uploadedImageUrl,
      adminEmail: formData.emailAdmin,
      imageFile,
    };

    await new Promise((resolve) => setTimeout(resolve, 800));

    onSuccess(newPharmacy);
    setLoading(false);
    setFormData({
      nom: "",
      adresse: "",
      telephone: "",
      latitude: "",
      longitude: "",
      emailAdmin: "",
      titre: "",
      description: "",
    });
    removeImage();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* === MODAL AGRANDI === */}
      <DialogContent className="max-w-6xl w-[95vw] max-h-[95vh] overflow-y-auto p-6">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">
            Ajouter une nouvelle pharmacie
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {/* Première ligne : Nom + Latitude + Longitude */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="nom" className="text-sm font-medium">
                Nom de la pharmacie *
              </Label>
              <Input
                id="nom"
                placeholder="Ex: Pharmacie Centrale"
                value={formData.nom}
                onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                className="py-5 text-base"
                required
              />
            </div>
            <div>
              <Label htmlFor="latitude" className="text-sm font-medium">
                Latitude
              </Label>
              <Input
                id="latitude"
                placeholder="6.1319"
                value={formData.latitude}
                onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                className="py-5 text-base"
              />
            </div>
            <div>
              <Label htmlFor="longitude" className="text-sm font-medium">
                Longitude
              </Label>
              <Input
                id="longitude"
                placeholder="1.2228"
                value={formData.longitude}
                onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                className="py-5 text-base"
              />
            </div>
          </div>

          {/* Deuxième ligne : Adresse + Titre */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="adresse" className="text-sm font-medium">
                Adresse *
              </Label>
              <Input
                id="adresse"
                placeholder="123 Rue Principale, Lomé"
                value={formData.adresse}
                onChange={(e) => setFormData({ ...formData, adresse: e.target.value })}
                className="py-5 text-base"
                required
              />
            </div>
            <div>
              <Label htmlFor="titre" className="text-sm font-medium">
                Titre (affiché sur la carte)
              </Label>
              <Input
                id="titre"
                placeholder="Pharmacie Centrale - Lomé"
                value={formData.titre}
                onChange={(e) => setFormData({ ...formData, titre: e.target.value })}
                className="py-5 text-base"
              />
            </div>
          </div>

          {/* Troisième ligne : Téléphone + Email */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="telephone" className="text-sm font-medium">
                Téléphone *
              </Label>
              <Input
                id="telephone"
                placeholder="+228 12345678"
                value={formData.telephone}
                onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                className="py-5 text-base"
                required
              />
            </div>
            <div>
              <Label htmlFor="emailAdmin" className="text-sm font-medium">
                Email du pharmacien admin *
              </Label>
              <Input
                id="emailAdmin"
                type="email"
                placeholder="pharmacien@exemple.com"
                value={formData.emailAdmin}
                onChange={(e) => setFormData({ ...formData, emailAdmin: e.target.value })}
                className="py-5 text-base"
                required
              />
              <p className="text-xs text-text-secondary mt-1">
                Un email d'invitation sera envoyé à cette adresse.
              </p>
            </div>
          </div>

          {/* Quatrième ligne : Description (pleine largeur) */}
          <div>
            <Label htmlFor="description" className="text-sm font-medium">
              Description
            </Label>
            <Input
              id="description"
              placeholder="Description de la pharmacie..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="py-5 text-base"
            />
          </div>

          {/* Upload d'image (pleine largeur) */}
          <div>
            <Label className="text-sm font-medium">Image de la pharmacie</Label>
            <div className="mt-2">
              {imagePreview ? (
                <div className="relative w-full max-w-xs">
                  <Image
                    src={imagePreview}
                    alt="Aperçu"
                    width={300}
                    height={200}
                    className="rounded-lg border border-border object-cover max-h-40 w-full"
                  />
                  <button
                    type="button"
                    onClick={removeImage}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div
                  className="w-full border-2 border-dashed border-border rounded-lg p-6 text-center cursor-pointer hover:border-[#009E60] transition-colors"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-8 w-8 text-text-secondary mx-auto mb-2" />
                  <p className="text-text-secondary">Cliquez pour importer une image</p>
                  <p className="text-xs text-text-secondary mt-1">JPG, PNG, WEBP (max 5 Mo)</p>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </div>
          </div>

          {/* Boutons */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="px-6 py-3 text-base"
            >
              Annuler
            </Button>
            <Button
              type="submit"
              className="bg-[#009E60] hover:bg-[#007a4b] text-white px-8 py-3 text-base"
              disabled={loading}
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Créer la pharmacie"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}