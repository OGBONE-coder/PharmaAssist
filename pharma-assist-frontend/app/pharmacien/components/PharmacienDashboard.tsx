"use client";

import { useState, useEffect } from "react";
import { Package, AlertCircle, Activity, ShieldCheck } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
  AreaChart, Area,
} from "recharts";

// ─── Palette ─────────────────────────────────────
const C = {
  green:      "#0F6E56",
  greenMid:   "#1D9E75",
  greenLight: "#9FE1CB",
  greenBg:    "#E8F5EE",
  blue:       "#185FA5",
  blueBg:     "#EBF5FB",
  amber:      "#B7660A",
  amberBg:    "#FEF4E6",
  danger:     "#A32D2D",
  dangerBg:   "#FDEDEB",
  purple:     "#534AB7",
  purpleBg:   "#EDE9FB",
  gray:       "#5C5851",
  border:     "#E2DDD4",
  bg:         "#F5F3EE",
};

// ─── Données fictives ─────────────────────────────
const CONSULTATIONS_SEMAINE = [
  { jour: "Lun", otc: 15, referes: 3 },
  { jour: "Mar", otc: 21, referes: 3 },
  { jour: "Mer", otc: 12, referes: 2 },
  { jour: "Jeu", otc: 27, referes: 4 },
  { jour: "Ven", otc: 34, referes: 4 },
  { jour: "Sam", otc: 20, referes: 2 },
  { jour: "Dim", otc: 8,  referes: 1 },
];

const CONSULTATIONS_MOIS = [
  { mois: "Jan", consultations: 180 },
  { mois: "Fév", consultations: 210 },
  { mois: "Mar", consultations: 195 },
  { mois: "Avr", consultations: 230 },
  { mois: "Mai", consultations: 247 },
  { mois: "Jun", consultations: 265 },
];

const SYMPTOMES = [
  { name: "Fièvre / Paludisme", value: 36, color: C.green },
  { name: "Toux / Rhume",       value: 19, color: C.blue  },
  { name: "Diarrhée",           value: 13, color: C.amber },
  { name: "Maux de tête",       value: 10, color: C.purple},
  { name: "Autres",             value: 22, color: C.greenLight },
];

const STOCKS = [
  { nom: "Paracétamol 500mg", niveau: 85, seuil: 30 },
  { nom: "Artéméther 80mg",   niveau: 12, seuil: 30 },
  { nom: "SRO sachets",       niveau: 28, seuil: 30 },
  { nom: "Ibuprofène 400mg",  niveau: 72, seuil: 30 },
  { nom: "Amoxicilline 500",  niveau: 45, seuil: 30 },
  { nom: "Metronidazole",     niveau: 60, seuil: 30 },
];

const CAS_STATUT = [
  { name: "Dispensés OTC",    value: 220, color: C.green  },
  { name: "Référés médecin",  value: 27,  color: C.danger },
];

const INTERACTIONS = [
  { semaine: "S13", interactions: 1 },
  { semaine: "S14", interactions: 2 },
  { semaine: "S15", interactions: 2 },
  { semaine: "S16", interactions: 4 },
  { semaine: "S17", interactions: 3 },
  { semaine: "S18", interactions: 5 },
  { semaine: "S19", interactions: 6 },
];

type Stats = {
  totalMedicaments: number;
  stockBas: number;
  totalConsultations: number;
  interactionsEvitees: number;
};

const FAKE_STATS: Stats = {
  totalMedicaments:    124,
  stockBas:            3,
  totalConsultations:  247,
  interactionsEvitees: 23,
};

type Props = { pharmacieId: string };

// ─── Tooltip personnalisé ─────────────────────────
type TooltipPayload = { color: string; name: string; value: number };
type TooltipProps = { active?: boolean; payload?: TooltipPayload[]; label?: string };

const CustomTooltip = ({ active, payload, label }: TooltipProps) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "#fff", border: `1px solid ${C.border}`,
      borderRadius: 8, padding: "10px 14px", fontSize: 12,
      boxShadow: "0 4px 16px rgba(0,0,0,0.08)"
    }}>
      <p style={{ fontWeight: 600, color: C.gray, marginBottom: 4 }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color, margin: "2px 0" }}>
          {p.name} : <strong>{p.value}</strong>
        </p>
      ))}
    </div>
  );
};

// ─── Barre de stock ───────────────────────────────
function StockBar({ nom, niveau, seuil }: { nom: string; niveau: number; seuil: number }) {
  const color = niveau < seuil ? C.danger : niveau < 50 ? C.amber : C.green;
  const label = niveau < seuil ? "Critique" : niveau < 50 ? "Bas" : "OK";
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
        <span style={{ fontSize: 12, color: C.gray, fontWeight: 500 }}>{nom}</span>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 20, background: color + "20", color }}>
            {label}
          </span>
          <span style={{ fontSize: 12, fontWeight: 600, color }}>{niveau}%</span>
        </div>
      </div>
      <div style={{ height: 8, background: "#F0EDE6", borderRadius: 4, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${niveau}%`, background: color, borderRadius: 4, transition: "width 0.8s ease" }} />
      </div>
    </div>
  );
}

// ─── Composant principal ──────────────────────────
export default function PharmacienDashboard({ pharmacieId }: Props) {
  const [stats, setStats] = useState<Stats>(FAKE_STATS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => { setStats(FAKE_STATS); setLoading(false); }, 600);
  }, [pharmacieId]);

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 200, color: C.gray, fontSize: 14 }}>
        Chargement du tableau de bord…
      </div>
    );
  }

  return (
    <div style={{ padding: "28px 32px", background: C.bg, minHeight: "100vh" }}>

      {/* En-tête */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 28, fontWeight: 400, color: "#1A1916", margin: 0 }}>Tableau de bord</h1>
        <p style={{ color: C.gray, fontSize: 13, marginTop: 4 }}>Vue d&apos;ensemble — Mai 2025 · Pharmacie de Lomé</p>
      </div>

      {/* KPI Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 28 }}>
        {[
          { label: "Consultations",       value: stats.totalConsultations,  icon: Activity,    color: C.green,  bg: C.greenBg,  trend: "+18% ce mois" },
          { label: "Stock critique",       value: stats.stockBas,            icon: AlertCircle, color: C.danger, bg: C.dangerBg, trend: "Réappro. urgent" },
          { label: "Médicaments",          value: stats.totalMedicaments,    icon: Package,     color: C.blue,   bg: C.blueBg,   trend: "Catalogue actif" },
          { label: "Interactions évitées", value: stats.interactionsEvitees, icon: ShieldCheck, color: C.purple, bg: C.purpleBg, trend: "Sécurité patients" },
        ].map(({ label, value, icon: Icon, color, bg, trend }) => (
          <div key={label} style={{ background: "#fff", borderRadius: 12, padding: "18px 20px", border: `1px solid ${C.border}`, borderLeft: `4px solid ${color}`, boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
              <span style={{ fontSize: 12, fontWeight: 500, color: C.gray }}>{label}</span>
              <div style={{ background: bg, borderRadius: 8, padding: 6 }}>
                <Icon size={16} color={color} />
              </div>
            </div>
            <div style={{ fontSize: 32, fontWeight: 300, color: "#1A1916", lineHeight: 1 }}>{value}</div>
            <div style={{ fontSize: 11, color, marginTop: 6, fontWeight: 500 }}>{trend}</div>
          </div>
        ))}
      </div>

      {/* Ligne 1 : Histogramme + Courbe mensuelle */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        <div style={{ background: "#fff", borderRadius: 12, padding: "20px 20px 12px", border: `1px solid ${C.border}`, boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, color: "#1A1916", margin: "0 0 4px" }}>Consultations par jour</h3>
          <p style={{ fontSize: 12, color: C.gray, marginBottom: 16 }}>OTC dispensés vs référés — semaine en cours</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={CONSULTATIONS_SEMAINE} barSize={20} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0EDE6" vertical={false} />
              <XAxis dataKey="jour" tick={{ fontSize: 11, fill: C.gray }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: C.gray }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
              <Bar dataKey="otc" name="Dispensés OTC"   fill={C.green}  radius={[4,4,0,0]} />
              <Bar dataKey="ref" name="Référés médecin" fill={C.danger} radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={{ background: "#fff", borderRadius: 12, padding: "20px 20px 12px", border: `1px solid ${C.border}`, boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, color: "#1A1916", margin: "0 0 4px" }}>Évolution mensuelle</h3>
          <p style={{ fontSize: 12, color: C.gray, marginBottom: 16 }}>Tendance sur les 6 derniers mois</p>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={CONSULTATIONS_MOIS}>
              <defs>
                <linearGradient id="gradGreen" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={C.green} stopOpacity={0.15} />
                  <stop offset="95%" stopColor={C.green} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0EDE6" vertical={false} />
              <XAxis dataKey="mois" tick={{ fontSize: 11, fill: C.gray }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: C.gray }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="consultations" name="Consultations" stroke={C.green} strokeWidth={2.5} fill="url(#gradGreen)" dot={{ fill: C.green, r: 4 }} activeDot={{ r: 6, strokeWidth: 0 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Ligne 2 : Camembert symptômes + Donut statut */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        <div style={{ background: "#fff", borderRadius: 12, padding: "20px 20px 12px", border: `1px solid ${C.border}`, boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, color: "#1A1916", margin: "0 0 4px" }}>Répartition des symptômes</h3>
          <p style={{ fontSize: 12, color: C.gray, marginBottom: 8 }}>Top 5 des motifs de consultation — mai 2025</p>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={SYMPTOMES} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                {SYMPTOMES.map((s, i) => (<Cell key={i} fill={s.color} stroke="none" />))}
              </Pie>
              <Legend formatter={(v) => <span style={{ fontSize: 11, color: C.gray }}>{v}</span>} />
              <Tooltip
                formatter={(v) => [`${v}%`, ""]}
                contentStyle={{ borderRadius: 8, border: `1px solid ${C.border}`, fontSize: 12 }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div style={{ background: "#fff", borderRadius: 12, padding: "20px 20px 12px", border: `1px solid ${C.border}`, boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, color: "#1A1916", margin: "0 0 4px" }}>Cas dispensés vs référés</h3>
          <p style={{ fontSize: 12, color: C.gray, marginBottom: 8 }}>Indicateur d&apos;efficacité du moteur IA — mai 2025</p>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={CAS_STATUT} cx="50%" cy="50%" innerRadius={65} outerRadius={90} paddingAngle={4} dataKey="value" startAngle={90} endAngle={-270}>
                {CAS_STATUT.map((c, i) => (<Cell key={i} fill={c.color} stroke="none" />))}
              </Pie>
              <Legend formatter={(v, entry) => {
                const payload = entry.payload as { value: number } | undefined;
                return <span style={{ fontSize: 11, color: C.gray }}>{v} — <strong>{payload?.value}</strong> cas</span>;
              }} />
              <Tooltip
                formatter={(v, name) => [`${v} cas`, name]}
                contentStyle={{ borderRadius: 8, border: `1px solid ${C.border}`, fontSize: 12 }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ textAlign: "center", marginTop: -120, marginBottom: 100 }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: C.green }}>89%</div>
            <div style={{ fontSize: 10, color: C.gray }}>résolus OTC</div>
          </div>
        </div>
      </div>

      {/* Ligne 3 : Stocks + Interactions */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        <div style={{ background: "#fff", borderRadius: 12, padding: "20px 22px", border: `1px solid ${C.border}`, boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, color: "#1A1916", margin: "0 0 4px" }}>Niveaux de stock — médicaments OTC</h3>
          <p style={{ fontSize: 12, color: C.gray, marginBottom: 18 }}>Seuil d&apos;alerte fixé à 30% · Rouge = critique</p>
          {STOCKS.map((s) => (<StockBar key={s.nom} {...s} />))}
        </div>

        <div style={{ background: "#fff", borderRadius: 12, padding: "20px 20px 12px", border: `1px solid ${C.border}`, boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, color: "#1A1916", margin: "0 0 4px" }}>Interactions médicamenteuses détectées</h3>
          <p style={{ fontSize: 12, color: C.gray, marginBottom: 16 }}>Interactions évitées chaque semaine grâce au vérificateur IA</p>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={INTERACTIONS}>
              <defs>
                <linearGradient id="gradBlue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={C.blue} stopOpacity={0.15} />
                  <stop offset="95%" stopColor={C.blue} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0EDE6" vertical={false} />
              <XAxis dataKey="semaine" tick={{ fontSize: 11, fill: C.gray }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: C.gray }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="interactions" name="Interactions évitées" stroke={C.blue} strokeWidth={2.5} fill="url(#gradBlue)" dot={{ fill: C.blue, r: 4 }} activeDot={{ r: 6, strokeWidth: 0 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Actions rapides */}
      <div style={{ background: C.greenBg, borderRadius: 12, border: `1px solid ${C.green}30`, padding: "18px 22px" }}>
        <h3 style={{ fontSize: 14, fontWeight: 600, color: "#1A1916", marginBottom: 12 }}>⚡ Actions rapides</h3>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {[
            { label: "Ajouter un médicament",       primary: true  },
            { label: "Gérer les horaires de garde", primary: false },
            { label: "Voir les dossiers patients",  primary: false },
            { label: "Exporter rapport PDF",        primary: false },
          ].map(({ label, primary }) => (
            <button
              key={label}
              style={{
                padding: "8px 16px", borderRadius: 8, fontSize: 13, fontWeight: 500,
                cursor: "pointer", background: primary ? C.green : "transparent",
                color: primary ? "#fff" : C.green,
                border: primary ? "none" : `1px solid ${C.green}`,
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
