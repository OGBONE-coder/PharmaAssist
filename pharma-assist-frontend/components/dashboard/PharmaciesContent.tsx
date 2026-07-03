import { PharmaciesMapWithControls } from "@/components/map/PharmaciesMapWithControls";

export default function PharmaciesContent() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-text-primary">Pharmacies à proximité</h2>
        <p className="text-base text-text-secondary">
          Sélectionnez une ville et ajustez le rayon pour voir les pharmacies disponibles.
        </p>
      </div>
      <PharmaciesMapWithControls />
    </div>
  );
}