"use client";

import { forwardRef, useEffect, useRef, useImperativeHandle } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

export type Pharmacie = {
  id: string;
  nom: string;
  adresse: string;
  lat: number;
  lng: number;
  statut: "ouvert" | "ferme" | "garde";
};

type Props = {
  pharmacies: Pharmacie[];
  center: [number, number];
  rayon: number;
  showRayon: boolean;
};

export const PharmaciesMap = forwardRef<HTMLDivElement, Props>(
  ({ pharmacies, center, rayon, showRayon }, ref) => {
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<L.Map | null>(null);

    useImperativeHandle(ref, () => mapRef.current as HTMLDivElement);

    useEffect(() => {
      if (!mapRef.current) return;

      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      const map = L.map(mapRef.current).setView(center, 15);
      mapInstanceRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '© OpenStreetMap',
      }).addTo(map);

      L.marker(center)
        .addTo(map)
        .bindPopup("📍 Ville sélectionnée")
        .openPopup();

      // Cercle du rayon (affiché uniquement si showRayon est true)
      if (showRayon) {
        L.circle(center, {
          radius: rayon * 1000,
          color: "#009E60",
          fillColor: "#009E60",
          fillOpacity: 0.1,
          weight: 2,
        }).addTo(map);
      }

      pharmacies.forEach((pharma) => {
        const color =
          pharma.statut === "ouvert"
            ? "#009E60"
            : pharma.statut === "garde"
            ? "#F59E0B"
            : "#EF4444";

        const distance = L.latLng(center[0], center[1]).distanceTo(
          L.latLng(pharma.lat, pharma.lng)
        );
        if (distance > rayon * 1000) return;

        const icon = L.divIcon({
          className: "custom-div-icon",
          html: `<div style="background-color:${color}; width:20px; height:20px; border-radius:50%; border:3px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.3);"></div>`,
          iconSize: [20, 20],
          iconAnchor: [10, 10],
        });

        const popupContent = `
          <div style="min-width:200px;">
            <strong>${pharma.nom}</strong><br/>
            ${pharma.adresse}<br/>
            ${distance > 0 ? `📏 ${Math.round(distance / 1000)} km` : ""}<br/>
            <span style="color:${color}; font-weight:bold;">
              ${pharma.statut === "ouvert" ? "🟢 Ouvert" : pharma.statut === "garde" ? "🟠 Garde" : "🔴 Fermé"}
            </span>
            <br/><br/>
            <a
              href="https://www.google.com/maps/dir/${center[0]},${center[1]}/${pharma.lat},${pharma.lng}"
              target="_blank"
              rel="noopener noreferrer"
              style="display:block; background:#009E60; color:white; text-align:center; padding:4px 8px; border-radius:4px; text-decoration:none; font-size:13px;"
            >
              🗺️ Itinéraire sur Google Maps
            </a>
          </div>
        `;

        L.marker([pharma.lat, pharma.lng], { icon })
          .addTo(map)
          .bindPopup(popupContent, { maxWidth: 280 });
      });

      // Contrôle plein écran
      const FullscreenControl = L.Control.extend({
        options: { position: 'bottomright' },
        onAdd: (map: L.Map) => {
          const container = L.DomUtil.create('div', 'leaflet-bar leaflet-control');
          const button = L.DomUtil.create('a', 'leaflet-control-fullscreen', container);
          button.innerHTML = '⛶';
          button.href = '#';
          button.title = 'Plein écran';
          button.style.cssText = 'font-size:22px; line-height:30px; text-align:center; display:block; font-weight:bold;';

          const updateButton = () => {
            if (document.fullscreenElement) {
              button.innerHTML = '⛶';
              button.title = 'Quitter plein écran';
              button.style.backgroundColor = '#e0e0e0';
            } else {
              button.innerHTML = '⛶';
              button.title = 'Plein écran';
              button.style.backgroundColor = '';
            }
          };

          document.addEventListener('fullscreenchange', updateButton);

          L.DomEvent.on(button, 'click', (e) => {
            L.DomEvent.stopPropagation(e);
            const container = map.getContainer();
            if (!document.fullscreenElement) {
              container.requestFullscreen?.().catch(() => {});
            } else {
              document.exitFullscreen?.();
            }
          });

          return container;
        },
        onRemove: () => {
          document.removeEventListener('fullscreenchange', () => {});
        },
      });

      map.addControl(new FullscreenControl());

      setTimeout(() => map.invalidateSize(), 200);

      return () => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.remove();
          mapInstanceRef.current = null;
        }
      };
    }, [pharmacies, center, rayon, showRayon]);

    return <div ref={mapRef} className="w-full h-[450px] rounded-xl border border-border" />;
  }
);

PharmaciesMap.displayName = "PharmaciesMap";