"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Package, AlertCircle, Tag, Hash, Upload } from "lucide-react";
import { C, Medicament, MEDICAMENTS_INIT, stockColor } from "@/app/pharmacien/components/medicaments-data";

// ─── Placeholder image ────────────────────────────
function ImgPlaceholder({ nom, size = 120 }: { nom: string; size?: number }) {
  const initials = nom.split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase();
  return (
    <div style={{
      width: size, height: size, borderRadius: size > 60 ? 14 : 8,
      background: C.greenBg, display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", flexShrink: 0,
    }}>
      <Package size={size > 60 ? 32 : 20} color={C.greenLight} />
      <span style={{ fontSize: size > 60 ? 11 : 9, color: C.green, fontWeight: 600, marginTop: 4 }}>{initials}</span>
    </div>
  );
}

export default function MedicamentDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();

  // NOTE : les données sont en mémoire (MEDICAMENTS_INIT) pour rester
  // cohérentes avec le reste de la démo. Dans une vraie application,
  // ce serait ici un fetch/API call basé sur params.id.
  const [meds, setMeds] = useState<Medicament[]>(MEDICAMENTS_INIT);
  const med = meds.find(m => m.id === params.id);

  function handleImageUpload(id: string, url: string) {
    setMeds(prev => prev.map(m => m.id === id ? { ...m, image: url } : m));
  }

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !med) return;
    const url = URL.createObjectURL(file);
    handleImageUpload(med.id, url);
  }

  if (!med) {
    return (
      <div style={{ padding: "28px 32px", background: C.bg, minHeight: "100vh" }}>
        <button
          onClick={() => router.push("/pharmacien/medicaments")}
          style={{
            display: "flex", alignItems: "center", gap: 8,
            background: "none", border: "none", cursor: "pointer",
            color: C.gray, fontSize: 13, fontWeight: 500, marginBottom: 24, padding: 0,
          }}
        >
          <ArrowLeft size={16} /> Retour au catalogue
        </button>
        <p style={{ color: C.gray, fontSize: 14 }}>Médicament introuvable.</p>
      </div>
    );
  }

  const stock = stockColor(med.quantite);

  return (
    <div style={{ padding: "28px 32px", background: C.bg, minHeight: "100vh" }}>

      <button
        onClick={() => router.push("/pharmacien/medicaments")}
        style={{
          display: "flex", alignItems: "center", gap: 8,
          background: "none", border: "none", cursor: "pointer",
          color: C.gray, fontSize: 13, fontWeight: 500, marginBottom: 24, padding: 0,
        }}
      >
        <ArrowLeft size={16} /> Retour au catalogue
      </button>

      <div style={{
        background: C.white, borderRadius: 16,
        border: `1px solid ${C.border}`,
        boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
        overflow: "hidden",
      }}>

        {/* Bandeau supérieur */}
        <div style={{ background: C.greenBg, padding: "24px 32px", borderBottom: `1px solid ${C.border}` }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 28 }}>

            <div style={{ position: "relative", flexShrink: 0 }}>
              {med.image
                ? <img src={med.image} alt={med.nom} style={{ width: 160, height: 160, objectFit: "contain", borderRadius: 14, border: `1px solid ${C.border}`, background: C.white }} />
                : <ImgPlaceholder nom={med.nom} size={160} />
              }
              <label style={{
                position: "absolute", bottom: 8, right: 8,
                background: C.green, borderRadius: 8, width: 30, height: 30,
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: "pointer", boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
              }}>
                <Upload size={14} color="#fff" />
                <input type="file" accept="image/*" style={{ display: "none" }} onChange={handleFile} />
              </label>
            </div>

            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                <span style={{
                  background: stock.bg, color: stock.color,
                  fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 20,
                }}>
                  {stock.label} · {med.quantite} unités
                </span>
                <span style={{
                  background: C.greenBg, color: C.green,
                  fontSize: 11, fontWeight: 500, padding: "3px 10px",
                  borderRadius: 20, border: `1px solid ${C.greenLight}`,
                }}>
                  {med.categorie}
                </span>
              </div>
              <h1 style={{ fontSize: 26, fontWeight: 700, color: "#1A1916", margin: "0 0 4px" }}>
                {med.nom}
              </h1>
              <p style={{ fontSize: 14, color: C.gray, margin: "0 0 8px" }}>
                {med.sousNom} · {med.dosage}
              </p>
              <p style={{ fontSize: 13, color: C.gray, lineHeight: 1.6 }}>
                {med.description} — {med.indication} · {med.ageMin}
              </p>
              <div style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
                <span style={{
                  background: C.white, border: `1px solid ${C.border}`,
                  fontSize: 12, padding: "4px 12px", borderRadius: 8, color: C.gray,
                }}>
                  📦 {med.conditionnement}
                </span>
                {med.marques?.map(m => (
                  <span key={m} style={{
                    background: C.white, border: `1px solid ${C.border}`,
                    fontSize: 12, padding: "4px 12px", borderRadius: 8, color: C.gray,
                  }}>{m}</span>
                ))}
              </div>
            </div>

            <div style={{
              background: C.white, border: `1px solid ${C.border}`,
              borderRadius: 12, padding: "20px 24px", textAlign: "center", minWidth: 140,
            }}>
              <div style={{ fontSize: 11, color: C.grayLight, marginBottom: 4 }}>Prix unitaire</div>
              <div style={{ fontSize: 32, fontWeight: 700, color: C.green, lineHeight: 1 }}>
                {med.prix.toFixed(2)}
              </div>
              <div style={{ fontSize: 13, color: C.gray }}>FCFA</div>
            </div>
          </div>
        </div>

        {/* Corps détail */}
        <div style={{ padding: "28px 32px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>

          <div>
            <h2 style={{ fontSize: 14, fontWeight: 600, color: "#1A1916", marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
              <Tag size={15} color={C.green} /> Fiche produit
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 0, border: `1px solid ${C.border}`, borderRadius: 10, overflow: "hidden" }}>
              {[
                { label: "Dénomination", value: med.nom },
                { label: "Principe actif", value: med.sousNom },
                { label: "Dosage", value: med.dosage },
                { label: "Catégorie", value: med.categorie },
                { label: "Indication", value: med.indication },
                { label: "Conditionnement", value: med.conditionnement },
                { label: "Âge minimum", value: med.ageMin },
              ].map(({ label, value }, i) => (
                <div key={label} style={{
                  display: "grid", gridTemplateColumns: "140px 1fr",
                  borderBottom: i < 6 ? `1px solid ${C.border}` : "none",
                }}>
                  <div style={{ padding: "10px 14px", background: C.bg, fontSize: 12, fontWeight: 500, color: C.gray }}>
                    {label}
                  </div>
                  <div style={{ padding: "10px 14px", fontSize: 12, color: "#1A1916" }}>
                    {value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 style={{ fontSize: 14, fontWeight: 600, color: "#1A1916", marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
              <Hash size={15} color={C.green} /> Gestion du stock
            </h2>

            <div style={{ background: stock.bg, border: `1px solid ${stock.color}30`, borderRadius: 10, padding: "16px 18px", marginBottom: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 13, fontWeight: 500, color: stock.color }}>Niveau de stock actuel</span>
                <span style={{ fontSize: 20, fontWeight: 700, color: stock.color }}>{med.quantite}</span>
              </div>
              <div style={{ height: 10, background: "#fff", borderRadius: 5, overflow: "hidden" }}>
                <div style={{
                  height: "100%", borderRadius: 5, background: stock.color,
                  width: `${Math.min((med.quantite / 50) * 100, 100)}%`,
                  transition: "width 0.8s ease",
                }} />
              </div>
              <div style={{ fontSize: 11, color: stock.color, marginTop: 6 }}>
                {stock.label} · Seuil d'alerte : 15 unités
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ display: "flex", gap: 8 }}>
                <button style={{
                  flex: 1, padding: "10px 0", background: C.green, color: "#fff",
                  border: "none", borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: "pointer",
                }}>
                  + Réceptionner stock
                </button>
                <button style={{
                  flex: 1, padding: "10px 0", background: "transparent",
                  color: C.green, border: `1px solid ${C.green}`,
                  borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: "pointer",
                }}>
                  Ajuster le stock
                </button>
              </div>
              <button style={{
                padding: "10px 0", background: C.amberBg, color: C.amber,
                border: `1px solid ${C.amber}40`, borderRadius: 8,
                fontSize: 13, fontWeight: 500, cursor: "pointer", display: "flex",
                alignItems: "center", justifyContent: "center", gap: 8,
              }}>
                <AlertCircle size={14} /> Commander auprès du fournisseur
              </button>
            </div>

            <div style={{ marginTop: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 500, color: C.gray, marginBottom: 8 }}>Derniers mouvements</div>
              {[
                { date: "19 mai", type: "Sortie", qte: -5, color: C.danger },
                { date: "15 mai", type: "Entrée", qte: +20, color: C.green },
                { date: "10 mai", type: "Sortie", qte: -8, color: C.danger },
              ].map((m, i) => (
                <div key={i} style={{
                  display: "flex", justifyContent: "space-between",
                  padding: "7px 0", borderBottom: i < 2 ? `1px solid ${C.border}` : "none",
                }}>
                  <span style={{ fontSize: 12, color: C.gray }}>{m.date} · {m.type}</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: m.color }}>
                    {m.qte > 0 ? "+" : ""}{m.qte} unités
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}