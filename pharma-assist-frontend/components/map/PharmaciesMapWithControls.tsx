"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Loader2, Search } from "lucide-react";
import { VILLES_TOGO, type Ville } from "@/lib/ville";
import { PharmaciesList } from "@/components/pharmacies/PharmaciesList";

// --- Type Pharmacie ---
type Pharmacie = {
  id: string;
  nom: string;
  adresse: string;
  telephone?: string;
  lat: number;
  lng: number;
  statut: "ouvert" | "ferme" | "garde";
  imageUrl?: string;
};

// --- Données fictives ---
const ALL_PHARMACIES: Pharmacie[] = [
  {
    id: "1",
    nom: "Pharmacie Centrale",
    adresse: "123 Av. Libération",
    telephone: "+228 12345678",
    lat: 6.1319,
    lng: 1.2228,
    statut: "ouvert",
    imageUrl: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=300&h=200&fit=crop",
  },
  {
    id: "2",
    nom: "Pharmacie de la Paix",
    adresse: "45 Rue des Martyrs",
    telephone: "+228 87654321",
    lat: 6.1255,
    lng: 1.215,
    statut: "garde",
    imageUrl: "https://images.unsplash.com/photo-1631549916768-4119b2e5f926?w=300&h=200&fit=crop",
  },
  {
    id: "3",
    nom: "Pharmacie Moderne",
    adresse: "67 Blvd 13 Janvier",
    telephone: "+228 45678912",
    lat: 6.141,
    lng: 1.23,
    statut: "ferme",
    imageUrl: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&h=200&fit=crop",
  },
  {
    id: "4",
    nom: "Pharmacie du Centre",
    adresse: "2 Rue du Commerce",
    telephone: "+228 11223344",
    lat: 6.119,
    lng: 1.218,
    statut: "ouvert",
  },
  {
    id: "5",
    nom: "Pharmacie Saint-Jean",
    adresse: "15 Rue de la Santé",
    telephone: "+228 55667788",
    lat: 6.135,
    lng: 1.225,
    statut: "garde",
    imageUrl: "https://images.unsplash.com/photo-1631549916768-4119b2e5f926?w=300&h=200&fit=crop",
  },
  {
    id: "6",
    nom: "Pharmacie de la Gare",
    adresse: "8 Place de la Gare",
    telephone: "+228 99887766",
    lat: 6.115,
    lng: 1.195,
    statut: "ferme",
  },
  {
    id: "7",
    nom: "Pharmacie Notre-Dame",
    adresse: "12 Rue de l'Église",
    telephone: "+228 33445566",
    lat: 6.148,
    lng: 1.21,
    statut: "ouvert",
    imageUrl: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=300&h=200&fit=crop",
  },
  {
    id: "8",
    nom: "Pharmacie de la Plage",
    adresse: "5 Boulevard de la Mer",
    telephone: "+228 77889900",
    lat: 6.155,
    lng: 1.235,
    statut: "ferme",
  },
];

// --- Import dynamique de la carte ---
const PharmaciesMap = dynamic(
  () => import("./PharmaciesMap").then((mod) => mod.PharmaciesMap),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[450px] bg-gray-100 rounded-xl flex items-center justify-center text-text-secondary">
        <Loader2 className="h-6 w-6 animate-spin mr-2 text-[#009E60]" />
        Chargement de la carte...
      </div>
    ),
  }
);

// --- Utilitaires ---
const findClosestVille = (lat: number, lng: number): Ville => {
  return VILLES_TOGO.reduce((prev, curr) => {
    const dPrev = Math.hypot(prev.lat - lat, prev.lng - lng);
    const dCurr = Math.hypot(curr.lat - lat, curr.lng - lng);
    return dCurr < dPrev ? curr : prev;
  });
};

const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

// --- Composant principal ---
export function PharmaciesMapWithControls() {
  const [selectedVille, setSelectedVille] = useState<Ville>(VILLES_TOGO[0]);
  const [userPosition, setUserPosition] = useState<[number, number] | null>(null);
  const [rayon, setRayon] = useState<number>(5);
  const [loading, setLoading] = useState(true);
  const [isGeolocationDone, setIsGeolocationDone] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // --- Persistance de l'état "rayonActivated" dans localStorage ---
  const [rayonActivated, setRayonActivated] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("pharma_rayonActivated");
      return stored !== null ? stored === "true" : true; // défaut = true
    }
    return true;
  });

  // Sauvegarder dans localStorage à chaque changement
  useEffect(() => {
    localStorage.setItem("pharma_rayonActivated", String(rayonActivated));
  }, [rayonActivated]);

  const geolocationAttempted = useRef(false);
  const mapContainerRef = useRef<HTMLDivElement>(null);

  const updateVilleFromPosition = useCallback((lat: number, lng: number) => {
    const ville = findClosestVille(lat, lng);
    setSelectedVille(ville);
    setUserPosition([lat, lng]);
    setLoading(false);
    setIsGeolocationDone(true);
  }, []);

  useEffect(() => {
    if (geolocationAttempted.current) return;
    geolocationAttempted.current = true;

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          updateVilleFromPosition(latitude, longitude);
        },
        () => {
          setTimeout(() => {
            setLoading(false);
            setIsGeolocationDone(true);
          }, 0);
        }
      );
    } else {
      setTimeout(() => {
        setLoading(false);
        setIsGeolocationDone(true);
      }, 0);
    }
  }, [updateVilleFromPosition]);

  const rayonMax = Math.round(Math.sqrt(selectedVille.superficie / Math.PI) * 0.8) || 10;
  const effectiveRayon = Math.min(rayon, Math.max(rayonMax, 1));
  const center: [number, number] = userPosition ?? [selectedVille.lat, selectedVille.lng];

  // Pharmacies pour la carte (filtrées par rayon si activé)
  const mapPharmacies = rayonActivated
    ? ALL_PHARMACIES
        .map((p) => ({ ...p, distance: calculateDistance(center[0], center[1], p.lat, p.lng) }))
        .filter((p) => p.distance <= effectiveRayon)
    : ALL_PHARMACIES;

  // Pharmacies pour la liste (TOUTES, avec recherche)
  const listPharmacies = ALL_PHARMACIES
    .map((p) => ({
      ...p,
      distance: userPosition
        ? calculateDistance(userPosition[0], userPosition[1], p.lat, p.lng)
        : calculateDistance(center[0], center[1], p.lat, p.lng),
    }))
    .filter((p) => {
      if (!searchQuery.trim()) return true;
      const query = searchQuery.toLowerCase();
      return p.nom.toLowerCase().includes(query) || p.adresse.toLowerCase().includes(query);
    });

  if (loading && !isGeolocationDone) {
    return (
      <div className="flex items-center justify-center h-[500px] bg-gray-100 rounded-xl">
        <Loader2 className="h-8 w-8 animate-spin text-[#009E60]" />
        <span className="ml-2 text-text-secondary">Récupération de votre position...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* --- Contrôles (sans le bouton plein écran) --- */}
      <div className="flex flex-wrap items-end gap-4 p-4 bg-white rounded-xl border border-border shadow-sm">
        <div className="flex-1 min-w-[180px]">
          <Label htmlFor="ville" className="text-sm font-medium text-text-secondary">
            Ville
          </Label>
          <Select
            value={selectedVille.nom}
            onValueChange={(nom) => {
              const ville = VILLES_TOGO.find((v) => v.nom === nom);
              if (ville) {
                setSelectedVille(ville);
                setUserPosition([ville.lat, ville.lng]);
              }
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Choisir une ville" />
            </SelectTrigger>
            <SelectContent>
              {VILLES_TOGO.map((ville) => (
                <SelectItem key={ville.nom} value={ville.nom}>
                  {ville.nom}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex-1 min-w-[150px]">
          <div className="flex items-center gap-3">
            <Label className="text-sm font-medium text-text-secondary whitespace-nowrap">
              Rayon : {effectiveRayon} km
            </Label>
            <Button
              variant={rayonActivated ? "default" : "outline"}
              size="sm"
              onClick={() => setRayonActivated(!rayonActivated)}
              className={rayonActivated ? "bg-[#009E60] hover:bg-[#007a4b]" : "border-[#009E60] text-[#009E60]"}
            >
              {rayonActivated ? "Filtre actif" : "Filtre désactivé"}
            </Button>
          </div>
          {rayonActivated && (
            <Slider
              value={[effectiveRayon]}
              onValueChange={(val) => setRayon(val[0])}
              min={1}
              max={rayonMax}
              step={0.5}
              className="w-full mt-1"
            />
          )}
        </div>

        <Button
          onClick={() => {
            if (navigator.geolocation) {
              navigator.geolocation.getCurrentPosition(
                (pos) => {
                  const { latitude, longitude } = pos.coords;
                  updateVilleFromPosition(latitude, longitude);
                },
                () => alert("Impossible de vous géolocaliser.")
              );
            }
          }}
          className="bg-[#009E60] text-white hover:bg-[#007a4b] px-6"
        >
          📍 Ma position
        </Button>
      </div>

      {/* --- Carte (le contrôle plein écran est intégré dans la carte) --- */}
      <PharmaciesMap
        ref={mapContainerRef}
        pharmacies={mapPharmacies}
        center={center}
        rayon={effectiveRayon}
        showRayon={rayonActivated}
      />

      {/* --- Barre de recherche + liste --- */}
      <div className="mt-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-text-secondary" />
            <input
              type="text"
              placeholder="Rechercher une pharmacie par nom ou adresse..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-border rounded-lg bg-background text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-[#009E60] transition-all"
            />
          </div>
          <span className="text-sm text-text-secondary">
            {listPharmacies.length} pharmacie{listPharmacies.length > 1 ? "s" : ""}
          </span>
        </div>
        <PharmaciesList pharmacies={listPharmacies} />
      </div>
    </div>
  );
}