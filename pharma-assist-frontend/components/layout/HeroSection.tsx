"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export function HeroSection() {
    return (
        <section className="relative overflow-hidden bg-background py-12 md:py-20">
            <div className="container mx-auto px-4 md:px-6">
                <div className="grid items-center gap-8 md:grid-cols-2">
                    {/* Texte (gauche) */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className="flex flex-col space-y-6"
                    >
                        <div className="inline-flex items-center rounded-full bg-medical/10 px-3 py-1 text-sm font-medium text-medical dark:bg-medical/20">
                            <span className="mr-1 h-2 w-2 rounded-full bg-medical animate-pulse"></span>
                            Pharmacies de garde disponibles
                        </div>
                        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl text-text-primary">
                            Votre santé au <br />
                            <span className="text-primary">cœur de la ville</span>
                        </h1>
                        <p className="text-lg text-text-secondary max-w-md">
                            Conseils préventifs, pharmacies de garde géolocalisées, rappels de
                            médicaments et disponibilité des produits en temps réel.
                        </p>
                        <div className="flex flex-wrap gap-4">
                            <Button className="bg-primary hover:bg-primary-dark text-white px-6 py-6 text-base">
                                Découvrir
                                <ArrowRight className="ml-2 h-5 w-5" />
                            </Button>
                            <Button variant="outline" className="border-primary/50 text-primary hover:bg-primary/5">
                                Pharmacie de garde
                            </Button>
                        </div>
                    </motion.div>

                    {/* Image (droite) avec animation */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
                        className="relative flex justify-center"
                    >
                        <div className="relative h-[300px] w-full max-w-[500px] overflow-hidden rounded-2xl shadow-xl md:h-[400px]">
                            <Image
                                src="/images/pharmacie-hero.jpg"
                                alt="Pharmacie moderne avec comptoir et rayonnages"
                                fill
                                className="object-cover"
                                priority
                            />
                            {/* Badge superposé "Garde 24/7" */}
                            <div className="absolute bottom-4 left-4 rounded-full bg-primary/90 px-4 py-2 text-sm font-medium text-white backdrop-blur-sm">
                                🏥 Garde 24/7
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}