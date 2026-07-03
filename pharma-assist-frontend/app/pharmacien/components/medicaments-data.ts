// ─── Palette PharmaAssist ────────────────────────
export const C = {
  green:      "#0F6E56",
  greenMid:   "#1D9E75",
  greenLight: "#9FE1CB",
  greenBg:    "#E8F5EE",
  danger:     "#A32D2D",
  dangerBg:   "#FDEDEB",
  amber:      "#B7660A",
  amberBg:    "#FEF4E6",
  gray:       "#5C5851",
  grayLight:  "#9B958C",
  border:     "#E2DDD4",
  bg:         "#F5F3EE",
  white:      "#FFFFFF",
};

// ─── Types ───────────────────────────────────────
export type Medicament = {
  id: string;
  nom: string;
  sousNom: string;
  description: string;
  indication: string;
  prix: number;
  quantite: number;
  categorie: string;
  dosage: string;
  conditionnement: string;
  ageMin: string;
  image: string | null;
  favoris: boolean;
  marques?: string[];
};

// ─── Données fictives enrichies ──────────────────
// NOTE: dans une vraie application, ces données viendraient d'une base de
// données / API. On les garde ici en mémoire partagée pour que la page
// liste et la page détail (nouveau fichier) puissent toutes deux y accéder
// via l'id du médicament présent dans l'URL.
export const MEDICAMENTS_INIT: Medicament[] = [
  {
    id: "1", nom: "Doliprane Tabs 1000mg", sousNom: "Paracétamol",
    description: "Antalgique et antipyrétique", indication: "Douleur et fièvre",
    prix: 2.30, quantite: 35, categorie: "Analgésique", dosage: "1000 mg",
    conditionnement: "8 comprimés", ageMin: "Dès 50 kg",
    image: null, favoris: false, marques: [],
  },
  {
    id: "2", nom: "Advil 400mg", sousNom: "Ibuprofène",
    description: "Anti-inflammatoire non stéroïdien", indication: "Douleurs et fièvre",
    prix: 3.40, quantite: 12, categorie: "AINS", dosage: "400 mg",
    conditionnement: "12 comprimés", ageMin: "Dès 15 ans",
    image: null, favoris: false, marques: ["Advil"],
  },
  {
    id: "3", nom: "Spasfon Lyoc", sousNom: "Phloroglucinol",
    description: "Antispasmodique", indication: "Douleurs spasmodiques",
    prix: 4.50, quantite: 8, categorie: "Antispasmodique", dosage: "80 mg",
    conditionnement: "10 comprimés", ageMin: "Dès 2 ans",
    image: null, favoris: false,
  },
  {
    id: "4", nom: "Forlax 10g", sousNom: "Macrogol 4000",
    description: "Laxatif osmotique", indication: "Constipation",
    prix: 4.49, quantite: 20, categorie: "Laxatif", dosage: "10 g",
    conditionnement: "20 sachets", ageMin: "Dès 8 ans",
    image: null, favoris: false,
  },
  {
    id: "5", nom: "Cétirizine 10mg", sousNom: "Cétirizine chlorhydrate",
    description: "Antihistaminique", indication: "Traitement des allergies",
    prix: 1.98, quantite: 7, categorie: "Antihistaminique", dosage: "10 mg",
    conditionnement: "7 comprimés", ageMin: "Dès 6 ans",
    image: null, favoris: false, marques: ["Viatris", "Biogaran", "Eg Labo"],
  },
  {
    id: "6", nom: "Citrate de Bétaïne UPSA 2g", sousNom: "Bétaïne citrate",
    description: "Médicament digestif", indication: "Digestion difficile, ballonnements",
    prix: 4.99, quantite: 20, categorie: "Digestif", dosage: "2 g",
    conditionnement: "20 comprimés", ageMin: "Dès 15 ans",
    image: null, favoris: false,
  },
];

// ─── Couleur niveau stock ─────────────────────────
export function stockColor(q: number) {
  if (q <= 5)  return { color: C.danger, bg: C.dangerBg, label: "Rupture imminente" };
  if (q <= 15) return { color: C.amber,  bg: C.amberBg,  label: "Stock bas" };
  return { color: C.green, bg: C.greenBg, label: "En stock" };
}