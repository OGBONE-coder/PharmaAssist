"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Phone, Clock, Loader2, Navigation, Sparkles } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

// Type pour une pharmacie
type Pharmacie = {
    id: string;
    nom: string;
    adresse: string;
    telephone: string;
    horaires: { jour: string; heures: string; estGarde?: boolean }[];
    statut: "ouvert" | "ferme" | "garde";
    distance?: string;
};

export default function PharmaciesPage() {
    const [pharmacies, setPharmacies] = useState<Pharmacie[]>([]);
    const [loading, setLoading] = useState(true);

    // Simulation de chargement (plus tard, appel API)
    useEffect(() => {
        // Données fictives pour l'instant
        const fakePharmacies: Pharmacie[] = [
            {
                id: "1",
                nom: "Pharmacie Centrale",
                adresse: "123 Avenue de la Libération, Lomé",
                telephone: "+228 12345678",
                horaires: [
                    { jour: "Lundi", heures: "08:00 - 12:00, 14:00 - 18:00" },
                    { jour: "Mardi", heures: "08:00 - 12:00, 14:00 - 18:00" },
                    { jour: "Mercredi", heures: "08:00 - 12:00, 14:00 - 18:00" },
                    { jour: "Jeudi", heures: "08:00 - 12:00, 14:00 - 18:00" },
                    { jour: "Vendredi", heures: "08:00 - 12:00, 14:00 - 18:00" },
                    { jour: "Samedi", heures: "09:00 - 13:00" },
                    { jour: "Dimanche", heures: "10:00 - 12:00", estGarde: true },
                ],
                statut: "ouvert",
                distance: "800m",
            },
            {
                id: "2",
                nom: "Pharmacie de la Paix",
                adresse: "45 Rue des Martyrs, Lomé",
                telephone: "+228 87654321",
                horaires: [
                    { jour: "Lundi", heures: "08:00 - 12:00, 14:00 - 18:00" },
                    { jour: "Mardi", heures: "08:00 - 12:00, 14:00 - 18:00" },
                    { jour: "Mercredi", heures: "08:00 - 12:00, 14:00 - 18:00" },
                    { jour: "Jeudi", heures: "08:00 - 12:00, 14:00 - 18:00" },
                    { jour: "Vendredi", heures: "08:00 - 12:00, 14:00 - 18:00" },
                    { jour: "Samedi", heures: "09:00 - 13:00" },
                    { jour: "Dimanche", heures: "Fermé" },
                ],
                statut: "garde",
                distance: "1.2km",
            },
            {
                id: "3",
                nom: "Pharmacie Moderne",
                adresse: "67 Boulevard du 13 Janvier, Lomé",
                telephone: "+228 45678912",
                horaires: [
                    { jour: "Lundi", heures: "08:00 - 12:00, 14:00 - 18:00" },
                    { jour: "Mardi", heures: "08:00 - 12:00, 14:00 - 18:00" },
                    { jour: "Mercredi", heures: "08:00 - 12:00, 14:00 - 18:00" },
                    { jour: "Jeudi", heures: "08:00 - 12:00, 14:00 - 18:00" },
                    { jour: "Vendredi", heures: "08:00 - 12:00, 14:00 - 18:00" },
                    { jour: "Samedi", heures: "Fermé" },
                    { jour: "Dimanche", heures: "Fermé" },
                ],
                statut: "ferme",
                distance: "2.5km",
            },
        ];

        setTimeout(() => {
            setPharmacies(fakePharmacies);
            setLoading(false);
        }, 500);
    }, []);

    const getStatutBadge = (statut: string) => {
        switch (statut) {
            case "ouvert":
                return (
                    <Badge className="border border-[#CFE7DA] bg-[#EAF5EF] text-[#365A49]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#5F7F6E]" />
                        Ouvert
                    </Badge>
                );
            case "garde":
                return (
                    <Badge className="border border-[#F6D8A8] bg-[#FFF0D6] text-[#9A5A16]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#D8893A]" />
                        Garde
                    </Badge>
                );
            case "ferme":
                return (
                    <Badge className="border border-[#E8D1DC] bg-[#F8E8EF] text-[#87546B]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#C06A8B]" />
                        Fermé
                    </Badge>
                );
            default:
                return null;
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-background text-text-primary">
            <Header />
            <main className="flex-1">
                <section className="border-b border-border bg-white">
                    <div className="container mx-auto grid gap-8 px-4 py-10 md:grid-cols-[1fr_0.72fr] md:px-6 md:py-14">
                        <div className="max-w-3xl">
                            <Badge className="mb-5 border-[#E6D6F7] bg-[#F5ECFF] text-[#7F45CC]">
                                <Sparkles className="h-3.5 w-3.5" />
                                Pharmacies proches
                            </Badge>
                            <h1 className="text-4xl font-semibold leading-tight tracking-normal text-text-primary md:text-5xl">
                                Trouvez une pharmacie disponible, simplement.
                            </h1>
                            <p className="mt-5 max-w-2xl text-base leading-8 text-text-secondary md:text-lg">
                                Consultez les pharmacies autour de vous, leur statut et leurs horaires dans une interface claire, douce et professionnelle.
                            </p>
                            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                                <a
                                    href="#liste-pharmacies"
                                    className="inline-flex h-12 items-center justify-center rounded-[8px] bg-primary px-6 text-sm font-semibold text-white transition-colors hover:bg-primary-light"
                                >
                                    Voir les pharmacies
                                </a>
                                <a
                                    href="/chat"
                                    className="inline-flex h-12 items-center justify-center rounded-[8px] border border-border bg-white px-6 text-sm font-semibold text-text-primary transition-colors hover:bg-muted"
                                >
                                    Chat prévention
                                </a>
                            </div>
                        </div>

                        <div className="grid content-end gap-4">
                            <div className="rounded-[8px] border border-border bg-[#F5ECFF] p-5">
                                <p className="text-sm font-semibold text-[#7F45CC]">Affichage en temps réel</p>
                                <p className="mt-2 text-sm leading-6 text-text-secondary">
                                    Statuts visibles, horaires détaillés et distances estimées pour vous orienter rapidement.
                                </p>
                            </div>
                            <div className="grid grid-cols-3 gap-3">
                                <div className="rounded-[8px] bg-[#EAF5EF] p-4">
                                    <p className="text-2xl font-semibold text-[#365A49]">1</p>
                                    <p className="mt-1 text-xs font-medium text-[#365A49]">ouverte</p>
                                </div>
                                <div className="rounded-[8px] bg-[#FFF0D6] p-4">
                                    <p className="text-2xl font-semibold text-[#9A5A16]">1</p>
                                    <p className="mt-1 text-xs font-medium text-[#9A5A16]">de garde</p>
                                </div>
                                <div className="rounded-[8px] bg-[#F8E8EF] p-4">
                                    <p className="text-2xl font-semibold text-[#87546B]">1</p>
                                    <p className="mt-1 text-xs font-medium text-[#87546B]">fermée</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {loading ? (
                    <div className="flex justify-center items-center py-12">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <span className="ml-2 text-text-secondary">Chargement des pharmacies...</span>
                    </div>
                ) : (
                    <div id="liste-pharmacies" className="container mx-auto px-4 py-10 md:px-6 md:py-12">
                        <div className="mb-6 flex flex-col justify-between gap-3 md:flex-row md:items-end">
                            <div>
                                <p className="text-sm font-semibold text-[#7F45CC]">Que souhaitez-vous gérer ?</p>
                                <h2 className="mt-2 text-2xl font-semibold text-text-primary">Pharmacies à proximité</h2>
                            </div>
                            <p className="max-w-xl text-sm leading-6 text-text-secondary">
                                Une vue synthétique pour repérer rapidement les pharmacies disponibles.
                            </p>
                        </div>

                        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                            {pharmacies.map((pharmacie) => (
                                <Card
                                    key={pharmacie.id}
                                    className="rounded-[8px] border border-border bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#D8C2F2] hover:shadow-md"
                                >
                                    <CardHeader className="flex flex-row items-start justify-between gap-4 px-5">
                                        <div>
                                            <CardTitle className="text-xl font-semibold text-text-primary">{pharmacie.nom}</CardTitle>
                                            <CardDescription className="mt-2 flex items-start gap-2 leading-6">
                                                <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#8F5AF7]" />
                                                <span>{pharmacie.adresse}</span>
                                            </CardDescription>
                                        </div>
                                        {getStatutBadge(pharmacie.statut)}
                                    </CardHeader>
                                    <CardContent className="space-y-4 px-5">
                                        <div className="grid gap-3 rounded-[8px] bg-[#FAFAF8] p-4">
                                            <div className="flex items-center gap-2 text-sm text-text-primary">
                                                <Phone className="h-4 w-4 text-[#8F5AF7]" />
                                                <span>{pharmacie.telephone}</span>
                                            </div>
                                            {pharmacie.distance && (
                                                <div className="flex items-center gap-2 text-sm text-text-primary">
                                                    <Navigation className="h-4 w-4 text-[#D8893A]" />
                                                    <span>À {pharmacie.distance}</span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="border-t border-border pt-4">
                                            <p className="flex items-center gap-2 text-sm font-semibold text-text-primary">
                                                <Clock className="h-4 w-4 text-text-secondary" />
                                                Horaires
                                            </p>
                                            <ul className="mt-3 space-y-2 text-sm">
                                                {pharmacie.horaires.map((h, idx) => (
                                                    <li key={idx} className="flex items-start justify-between gap-4">
                                                        <span className="font-medium text-text-primary">{h.jour}</span>
                                                        <span className={h.estGarde ? "text-right font-semibold text-[#9A5A16]" : "text-right text-text-secondary"}>
                                                            {h.heures}
                                                            {h.estGarde && " · Garde"}
                                                        </span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}
            </main>
            <Footer />
        </div>
    );
}
