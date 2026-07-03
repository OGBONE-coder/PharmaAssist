export type Ville = {
  nom: string;
  lat: number;
  lng: number;
  superficie: number; // en km²
};

export const VILLES_TOGO: Ville[] = [
  { nom: "Lomé", lat: 6.1319, lng: 1.2228, superficie: 90 },
  { nom: "Kara", lat: 9.5487, lng: 1.1858, superficie: 100 },
  { nom: "Sokodé", lat: 8.9833, lng: 1.1333, superficie: 100 },
  { nom: "Atakpamé", lat: 7.5333, lng: 1.1333, superficie: 75 },
  { nom: "Kpalimé", lat: 6.9, lng: 0.6333, superficie: 60 },
  { nom: "Tsévié", lat: 6.4333, lng: 1.2167, superficie: 50 },
];