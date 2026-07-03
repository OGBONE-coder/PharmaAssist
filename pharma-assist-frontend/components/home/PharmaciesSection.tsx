"use client";

import { MapPin, Clock, Phone } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// Données fictives pour l'instant (plus tard, on appellera l'API)
const pharmaciesFictives = [
    {
        id: "1",
        nom: "Pharmacie Centrale",
        adresse: "123 Avenue de la Libération, Lomé",
        telephone: "+228 12345678",
        statut: "ouvert", // ou "ferme" ou "garde"
        distance: "800m",
    },
    {
        id: "2",
        nom: "Pharmacie de la Paix",
        adresse: "45 Rue des Martyrs, Lomé",
        telephone: "+228 87654321",
        statut: "garde",
        distance: "1.2km",
    },
    {
        id: "3",
        nom: "Pharmacie Moderne",
        adresse: "67 Boulevard du 13 Janvier, Lomé",
        telephone: "+228 45678912",
        statut: "ferme",
        distance: "2.5km",
    },
];

export function PharmaciesSection() {
    // Fonction pour afficher le bon badge selon le statut
    const getStatutBadge = (statut: string) => {
        switch (statut) {
            case "ouvert":
                return <Badge className="bg-medical text-white">🟢 Ouvert</Badge>;
            case "garde":
                return <Badge className="bg-urgent text-white">🟠 Garde</Badge>;
            case "ferme":
                return <Badge variant="outline" className="text-text-secondary">🔴 Fermé</Badge>;
            default:
                return null;
        }
    };

    return (
        <section className="py-12 bg-background md:py-20">
            <div className="container mx-auto px-4 md:px-6">
                <div className="flex flex-col items-center text-center mb-10">
                    <h2 className="text-3xl font-bold tracking-tight text-text-primary md:text-4xl">
                        Pharmacies à proximité
                    </h2>
                    <p className="mt-2 text-text-secondary max-w-md">
                        Retrouvez les pharmacies ouvertes près de chez vous, avec les gardes en temps réel.
                    </p>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {pharmaciesFictives.map((pharmacie) => (
                        <Card key={pharmacie.id} className="overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                            <CardContent className="p-6 space-y-4">
                                <div className="flex items-start justify-between">
                                    <h3 className="text-lg font-semibold text-text-primary">{pharmacie.nom}</h3>
                                    {getStatutBadge(pharmacie.statut)}
                                </div>

                                <div className="space-y-2 text-sm text-text-secondary">
                                    <div className="flex items-center gap-2">
                                        <MapPin className="h-4 w-4 text-primary" />
                                        <span>{pharmacie.adresse}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Phone className="h-4 w-4 text-primary" />
                                        <span>{pharmacie.telephone}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Clock className="h-4 w-4 text-primary" />
                                        <span>À {pharmacie.distance}</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </section>
    );
}