import { HeroSection } from "@/components/layout/HeroSection";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { PharmaciesSection } from "@/components/home/PharmaciesSection";

export default function HomePage() {
  return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1">
            <HeroSection />
            <PharmaciesSection />
          {/* Nous ajouterons ici les autres sections (pharmacies, etc.) plus tard */}
        </main>
        <Footer />
      </div>
  );
}
