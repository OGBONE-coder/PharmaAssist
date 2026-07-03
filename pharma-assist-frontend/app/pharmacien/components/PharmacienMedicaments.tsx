"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Package } from "lucide-react";
import { C, Medicament, MEDICAMENTS_INIT, stockColor } from "@/app/pharmacien/components/medicaments-data";

type Props = { pharmacieId: string };

// ─── Placeholder image ────────────────────────────
function ImgPlaceholder({ nom, size = 120 }: { nom: string; size?: number }) {
  const initials = nom.split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase();
  return (
    <div style={{
      width: size, height: size, borderRadius: size > 60 ? 14 : 8,
      background: C.greenBg, display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", flexShrink: 0,
    }}>
      <Package size={size > 60 ? 48 : 20} color={C.greenLight} />
      <span style={{ fontSize: size > 60 ? 16 : 9, color: C.green, fontWeight: 600, marginTop: 6 }}>{initials}</span>
    </div>
  );
}

// ─── Carte médicament (agrandie ×2, sans like ni panier) ──────────
function MedicamentCard({
  med, onClick,
}: { med: Medicament; onClick: () => void }) {
  const stock = stockColor(med.quantite);
  const [hover, setHover] = useState(false);

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        background: C.white, borderRadius: 24,
        border: `1px solid ${hover ? C.green : C.border}`,
        padding: 32, cursor: "pointer", position: "relative",
        transition: "all 0.2s",
        boxShadow: hover ? "0 8px 40px rgba(15,110,86,0.12)" : "0 2px 8px rgba(0,0,0,0.05)",
        display: "flex", flexDirection: "column", gap: 20,
      }}
    >
      {/* Badge stock */}
      <div style={{
        position: "absolute", top: 24, left: 24,
        background: stock.bg, color: stock.color,
        fontSize: 20, fontWeight: 600, padding: "4px 16px", borderRadius: 40,
      }}>
        {stock.label}
      </div>

      {/* Image */}
      <div style={{ display: "flex", justifyContent: "center", paddingTop: 40 }}>
        {med.image
          ? <img src={med.image} alt={med.nom} style={{ width: 240, height: 240, objectFit: "contain", borderRadius: 16 }} />
          : <ImgPlaceholder nom={med.nom} size={240} />
        }
      </div>

      {/* Infos */}
      <div>
        <h3 style={{ fontSize: 28, fontWeight: 600, color: "#1A1916", margin: "0 0 4px", lineHeight: 1.4 }}>
          {med.nom}
        </h3>
        <p style={{ fontSize: 24, color: C.gray, margin: "0 0 8px" }}>
          {med.indication} · {med.ageMin}
        </p>
        <span style={{
          display: "inline-block", fontSize: 22, padding: "6px 20px",
          background: C.greenBg, color: C.green, borderRadius: 40, fontWeight: 500,
        }}>
          {med.conditionnement}
        </span>
        {med.marques && med.marques.length > 0 && (
          <div style={{ marginTop: 12 }}>
            <span style={{ fontSize: 20, color: C.grayLight }}>Marque </span>
            {med.marques.map(m => (
              <span key={m} style={{
                display: "inline-block", fontSize: 20, padding: "4px 16px",
                border: `1px solid ${C.border}`, borderRadius: 12,
                color: C.gray, marginRight: 8, marginTop: 4,
              }}>{m}</span>
            ))}
          </div>
        )}
      </div>

      {/* Prix */}
      <div style={{ marginTop: "auto" }}>
        <span style={{ fontSize: 44, fontWeight: 700, color: "#1A1916" }}>
          {med.prix.toFixed(2)} <span style={{ fontSize: 28 }}>FCFA</span>
        </span>
      </div>
    </div>
  );
}

// ─── Composant principal ─────────────────────────
export default function PharmacienMedicaments({ pharmacieId }: Props) {
  const router = useRouter();
  const [meds] = useState<Medicament[]>(MEDICAMENTS_INIT);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("Tous");

  const categories = ["Tous", ...Array.from(new Set(meds.map(m => m.categorie)))];

  const filtered = meds.filter(m => {
    const q = search.toLowerCase();
    const matchSearch = m.nom.toLowerCase().includes(q) || m.categorie.toLowerCase().includes(q) || m.description.toLowerCase().includes(q);
    const matchCat = catFilter === "Tous" || m.categorie === catFilter;
    return matchSearch && matchCat;
  });

  function goToDetail(id: string) {
    // Navigue vers la page dédiée (nouveau fichier de route) au lieu
    // d'afficher un composant de détail dans le même fichier.
    router.push(`/pharmacien/medicaments/${id}`);
  }

  return (
    <div style={{ padding: "28px 32px", background: C.bg, minHeight: "100vh" }}>

      {/* En-tête */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 28, fontWeight: 400, color: "#1A1916", margin: 0 }}>
            Catalogue médicaments
          </h1>
          <p style={{ fontSize: 13, color: C.gray, marginTop: 4 }}>
            {meds.length} médicaments · Cliquez sur une carte pour voir le détail
          </p>
        </div>
        <button style={{
          background: C.green, color: "#fff", border: "none",
          borderRadius: 8, padding: "10px 18px", fontSize: 13,
          fontWeight: 500, cursor: "pointer",
        }}>
          + Ajouter un médicament
        </button>
      </div>

      {/* Barre de recherche + filtres */}
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ position: "relative", flex: 1, minWidth: 240 }}>
          <Search size={16} color={C.grayLight} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
          <input
            style={{
              width: "100%", paddingLeft: 38, paddingRight: 14, paddingTop: 10, paddingBottom: 10,
              border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 13,
              color: "#1A1916", background: C.white, outline: "none", boxSizing: "border-box",
            }}
            placeholder="Rechercher un médicament, une catégorie..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {categories.map(cat => (
            <button key={cat} onClick={() => setCatFilter(cat)} style={{
              padding: "8px 14px", borderRadius: 20, fontSize: 12, fontWeight: 500,
              cursor: "pointer", border: `1px solid ${catFilter === cat ? C.green : C.border}`,
              background: catFilter === cat ? C.greenBg : C.white,
              color: catFilter === cat ? C.green : C.gray,
              transition: "all 0.15s",
            }}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grille de cartes — largeur minimale doublée (210px → 420px) */}
      {filtered.length === 0 ? (
        <div style={{
          textAlign: "center", padding: "60px 20px",
          color: C.gray, fontSize: 14,
        }}>
          <Package size={40} color={C.border} style={{ marginBottom: 12 }} />
          <p>Aucun médicament trouvé pour « {search} »</p>
        </div>
      ) : (
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(420px, 1fr))",
          gap: 32,
        }}>
          {filtered.map(med => (
            <MedicamentCard
              key={med.id}
              med={med}
              onClick={() => goToDetail(med.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}