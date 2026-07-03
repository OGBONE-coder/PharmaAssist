"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, Pill, MapPin, MessageSquare } from "lucide-react";
import { ChatPanel } from "@/components/chat/ChatPanel";
import { Button } from "@/components/ui/button";
import { useRouter, useSearchParams } from "next/navigation";

// Import des composants de contenu
import PharmaciesContent from "@/components/dashboard/PharmaciesContent";
import MedicamentsContent from "@/components/dashboard/MedicamentsContent";
import RappelsContent from "@/components/dashboard/RappelsContent";

export default function DashboardPage() {
    const { user } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    const [isChatOpen, setIsChatOpen] = useState(true);

    const currentTab = searchParams.get("tab") || "pharmacies";

    const changeTab = (tab: string) => {
        router.push(`/dashboard?tab=${tab}`, { scroll: false });
    };

    if (!user) {
        return (
            <div className="h-screen bg-background p-6 flex items-center justify-center overflow-hidden">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                    <p className="mt-4 text-text-secondary text-base">Chargement de votre espace...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="h-screen bg-background flex flex-col overflow-hidden">
            {/* Header fixe */}
            <div className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 flex-shrink-0 z-10">
                <div className="container mx-auto px-4 py-4 flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-bold text-text-primary">
                            Bienvenue, {user?.email?.split("@")[0] || "Patient"} 👋
                        </h1>
                        <p className="text-base text-text-secondary mt-1">
                            Voici votre espace personnel PharmaAssist
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            variant={isChatOpen ? "default" : "outline"}
                            size="default"
                            onClick={() => setIsChatOpen(!isChatOpen)}
                            className="flex items-center gap-2 px-4 py-2 text-base"
                        >
                            <MessageSquare className="h-5 w-5" />
                            {isChatOpen ? "Fermer le chat" : "Ouvrir le chat"}
                        </Button>
                    </div>
                </div>
            </div>

            {/* Barre de navigation interne */}
            <div className="border-b border-border bg-background flex-shrink-0">
                <div className="container mx-auto px-4 flex gap-2 py-3 overflow-x-auto">
                    {[
                        { id: "pharmacies", label: "Pharmacies", icon: MapPin },
                        { id: "medicaments", label: "Médicaments", icon: Pill },
                        { id: "rappels", label: "Rappels", icon: Activity },
                    ].map((tab) => (
                        <Button
                            key={tab.id}
                            variant={currentTab === tab.id ? "default" : "ghost"}
                            size="default"
                            onClick={() => changeTab(tab.id)}
                            className="flex items-center gap-2 px-4 py-2 text-base"
                        >
                            <tab.icon className="h-5 w-5" />
                            <span className="hidden sm:inline">{tab.label}</span>
                        </Button>
                    ))}
                </div>
            </div>

            {/* Contenu principal */}
            <div className="flex-1 flex overflow-hidden min-h-0">
                <div className={`flex-1 overflow-y-auto min-h-0 p-6 transition-all duration-300 ${isChatOpen ? "pr-4" : ""}`}>
                    {currentTab === "pharmacies" && <PharmaciesContent />}
                    {currentTab === "medicaments" && <MedicamentsContent />}
                    {currentTab === "rappels" && <RappelsContent />}
                </div>
                <ChatPanel isOpen={isChatOpen} />
            </div>
        </div>
    );
}