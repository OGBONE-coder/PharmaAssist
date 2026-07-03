"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Store, Pill, Users, Star } from "lucide-react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from "chart.js";
import { Bar, Doughnut, Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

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

const FAKE_PHARMACIES: Pharmacie[] = [
  { id: "1", nom: "Pharmacie Centrale", adresse: "123 Av. Libération, Lomé", telephone: "+228 12345678", latitude: 6.1319, longitude: 1.2228, statut: "actif", adminEmail: "pharmacien1@exemple.com", note: 4.7 },
  { id: "2", nom: "Pharmacie de la Paix", adresse: "45 Rue des Martyrs, Lomé", telephone: "+228 87654321", latitude: 6.1255, longitude: 1.215, statut: "inactif", adminEmail: "pharmacien2@exemple.com", note: 4.2 },
  { id: "3", nom: "Pharmacie Moderne", adresse: "67 Blvd 13 Janvier, Lomé", telephone: "+228 45678912", latitude: 6.141, longitude: 1.23, statut: "actif", adminEmail: "pharmacien3@exemple.com", note: 4.0 },
  { id: "4", nom: "Pharmacie du Centre", adresse: "2 Rue du Commerce, Atakpamé", telephone: "+228 11223344", latitude: 7.5333, longitude: 1.1333, statut: "actif", adminEmail: "pharmacien4@exemple.com", note: 4.7 },
  { id: "5", nom: "Pharmacie Saint-Jean", adresse: "15 Rue de la Santé, Kara", telephone: "+228 55667788", latitude: 9.5487, longitude: 1.1858, statut: "actif", adminEmail: "pharmacien5@exemple.com", note: 4.3 },
  { id: "6", nom: "Pharmacie de la Gare", adresse: "8 Place de la Gare, Kpalimé", telephone: "+228 99887766", latitude: 6.9, longitude: 0.6333, statut: "inactif", adminEmail: "pharmacien6@exemple.com", note: 3.8 },
];

const cityData = {
  labels: ["Lomé", "Kara", "Sokodé", "Atakpamé", "Kpalimé", "Tsévié"],
  datasets: [{ label: "Nombre de pharmacies", data: [3, 1, 0, 1, 1, 0], backgroundColor: ["#009E60", "#0D9488", "#14B8A6", "#0F766E", "#10B981", "#065F46"], borderRadius: 6 }],
};

const statusData = {
  labels: ["Actif", "Inactif"],
  datasets: [{
    data: [FAKE_PHARMACIES.filter((p) => p.statut === "actif").length, FAKE_PHARMACIES.filter((p) => p.statut === "inactif").length],
    backgroundColor: ["#009E60", "#E5E7EB"],
    borderColor: ["#ffffff", "#ffffff"],
    borderWidth: 2,
  }],
};

const evolutionData = {
  labels: ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin"],
  datasets: [{ label: "Pharmacies créées", data: [0, 1, 0, 1, 2, 1], borderColor: "#009E60", backgroundColor: "rgba(0, 158, 96, 0.1)", tension: 0.3, fill: true, pointBackgroundColor: "#009E60", pointRadius: 4 }],
};

const topPharmacies = [...FAKE_PHARMACIES].sort((a, b) => (b.note ?? 0) - (a.note ?? 0)).slice(0, 5);
const topData = {
  labels: topPharmacies.map((p) => p.nom),
  datasets: [{ label: "Note moyenne", data: topPharmacies.map((p) => p.note ?? 0), backgroundColor: "#009E60", borderRadius: 6 }],
};

export default function AdminDashboard() {
  const stats = { pharmacies: FAKE_PHARMACIES.length, medicaments: 45, utilisateurs: 120, avis: 67 };

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Pharmacies", value: stats.pharmacies, icon: Store, color: "border-l-[#009E60]", iconColor: "text-[#009E60]" },
          { label: "Médicaments", value: stats.medicaments, icon: Pill, color: "border-l-blue-500", iconColor: "text-blue-500" },
          { label: "Utilisateurs", value: stats.utilisateurs, icon: Users, color: "border-l-amber-500", iconColor: "text-amber-500" },
          { label: "Avis", value: stats.avis, icon: Star, color: "border-l-purple-500", iconColor: "text-purple-500" },
        ].map(({ label, value, icon: Icon, color, iconColor }) => (
          <Card key={label} className={`border-l-4 ${color} shadow-sm`}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-text-secondary">{label}</CardTitle>
              <Icon className={`h-5 w-5 ${iconColor}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-text-primary">{value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="shadow-sm">
          <CardHeader><CardTitle className="text-lg font-semibold">Pharmacies par ville</CardTitle></CardHeader>
          <CardContent className="h-64"><Bar data={cityData} options={{ maintainAspectRatio: false }} /></CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader><CardTitle className="text-lg font-semibold">Statut des pharmacies</CardTitle></CardHeader>
          <CardContent className="h-64 flex items-center justify-center"><Doughnut data={statusData} options={{ maintainAspectRatio: false }} /></CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="shadow-sm">
          <CardHeader><CardTitle className="text-lg font-semibold">Évolution (6 mois)</CardTitle></CardHeader>
          <CardContent className="h-64"><Line data={evolutionData} options={{ maintainAspectRatio: false }} /></CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader><CardTitle className="text-lg font-semibold">Top 5 pharmacies</CardTitle></CardHeader>
          <CardContent className="h-64">
            <Bar data={topData} options={{ indexAxis: "y", maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
