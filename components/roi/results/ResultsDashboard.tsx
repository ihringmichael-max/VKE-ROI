"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, PieChart, Pie, Cell, Legend,
} from "recharts";
import { Button } from "@/components/ui/button";
import {
  Download, Loader2, CheckCircle2, TrendingUp, Users, Package,
  Gauge, AlertTriangle, XCircle, BarChart3, Factory,
  CalendarClock, ClipboardCheck, ArrowRight, Target,
} from "lucide-react";
import { eur, eurKompakt, num, pct } from "../formulas";
import type { ROIResult, WizardData, LeadData } from "../types";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const PRODUCT_COLORS = ["#111111", "#d72c29", "#555555", "#999999", "#c9c9c9"];
const POSITIVE_GREEN = "#16803a";

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-white border border-black/10 rounded-xl ${className}`}>
      {children}
    </div>
  );
}

function BlockHeader({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-2 p-5 border-b border-black/10">
      <span className="text-[#d72c29]">{icon}</span>
      <h3 className="text-sm font-display font-bold text-[#111111] tracking-wider uppercase">{title}</h3>
    </div>
  );
}

interface TooltipProps { active?: boolean; payload?: Array<{name:string;value:number;color:string}>; label?: string }
function CustomTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-black/10 rounded-lg p-3 text-xs shadow-xl">
      <p className="text-[#555555] mb-2 font-display uppercase tracking-wider">
        {label === "0" ? "Invest (Jahr 0)" : `Jahr ${label}`}
      </p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 mb-1">
          <span className="w-2 h-2 rounded-full shrink-0" style={{ background: p.color }} />
          <span className="text-[#555555]">{p.name}:</span>
          <span className="font-body font-semibold ml-auto pl-2"
            style={{ color: p.value < 0 ? "#d72c29" : POSITIVE_GREEN }}>
            {eurKompakt(p.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

function amortText(result: ROIResult) {
  return isFinite(result.amortisationMonate)
    ? `${(result.amortisationMonate / 12).toFixed(1).replace(".", ",")} Jahre`
    : "kein Break-even";
}

function strongestDriver(result: ROIResult) {
  if (result.personaleinsparung <= 0 && result.qualitaetseinsparungGesamt <= 0) {
    return "kein positiver Treiber";
  }
  return result.personaleinsparung >= result.qualitaetseinsparungGesamt
    ? "Personalentlastung"
    : "Ausschussreduktion";
}

function SummaryTile({
  label, value, sub, positive = false, nowrap = true, compact = false,
}: { label: string; value: string; sub: string; positive?: boolean; nowrap?: boolean; compact?: boolean }) {
  return (
    <div className="rounded-lg bg-[#f5f5f5] border border-black/10 p-4 min-w-0">
      <p className="text-[10px] text-[#555555] uppercase tracking-wider mb-1">{label}</p>
      <p className={`${compact ? "text-lg md:text-xl" : "text-xl md:text-2xl"} font-display font-extrabold leading-tight ${nowrap ? "whitespace-nowrap" : ""} ${positive ? "text-green-700" : "text-[#111111]"}`}>
        {value}
      </p>
      <p className="text-[11px] text-[#999999] mt-1">{sub}</p>
    </div>
  );
}

// ─── Executive Summary ───────────────────────────────────────────────────────

function ExecutiveSummary({ result, jahre }: { result: ROIResult; jahre: number }) {
  const finalYear = result.projektion[jahre];
  const positive = result.nettoJahresvorteil > 0 && result.ampel !== "rot";
  const hasFreeCapacity = result.zusaetzlicheMaschinenzeit > 0;
  const headline = positive
    ? `Rechnet sich nach ${amortText(result)}`
    : result.nettoJahresvorteil > 0
      ? `Wirtschaftlich möglich, aber langsam`
      : "Aktuell kein belastbarer Business Case";

  return (
    <div className="relative overflow-hidden rounded-xl border border-black/10 bg-white">
      <div className="absolute inset-y-0 left-0 w-1 bg-[#d72c29]" />
      <div className="p-5 md:p-6">
        <div className="space-y-5">
          <div className="max-w-3xl">
            <p className="text-[10px] text-[#555555] uppercase tracking-[0.2em] mb-2">Management-Fazit</p>
            <h2 className="text-3xl md:text-4xl font-display font-extrabold text-[#111111] tracking-wide leading-tight">
              {headline}
            </h2>
            <p className="text-sm text-[#555555] mt-3 leading-relaxed">
              Die Rechnung basiert auf harten Effekten: Personalentlastung, direkter Materialvorteil durch weniger Ausschuss
              und abgezogene Betriebskosten. Freie Kapazität wird separat gezeigt und erst monetarisiert, wenn ein Deckungsbeitrag bekannt ist.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <SummaryTile
              label="Netto-Vorteil/Jahr"
              value={eurKompakt(result.nettoJahresvorteil)}
              sub="Personal + Qualität − OpEx"
              positive={result.nettoJahresvorteil >= 0}
            />
            <SummaryTile
              label={`Kapitalwert ${jahre} J.`}
              value={finalYear ? eurKompakt(finalYear.kapitalwert) : "—"}
              sub="kumuliert nach Invest"
              positive={!!finalYear && finalYear.kapitalwert >= 0}
            />
            <SummaryTile
              label="Haupttreiber"
              value={strongestDriver(result) === "Personalentlastung" ? "Personal" : strongestDriver(result)}
              sub="größter Nutzenblock"
              nowrap={false}
              compact
            />
            <SummaryTile
              label="Freie Zeit"
              value={hasFreeCapacity ? `${num(result.zusaetzlicheMaschinenzeit)} h/J.` : "keine Reserve"}
              sub={hasFreeCapacity ? "zusätzliche Maschinenkapazität" : "Teilemix nutzt die Soll-Kapazität"}
              nowrap={false}
              compact
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Nutzenbrücke ────────────────────────────────────────────────────────────

function NutzenBridge({ result }: { result: ROIResult }) {
  const gross = result.gesamteinsparungJaehrlich;
  const personalPct = gross > 0 ? Math.max(0, result.personaleinsparung) / gross * 100 : 0;
  const qualityPct = gross > 0 ? Math.max(0, result.qualitaetseinsparungGesamt) / gross * 100 : 0;
  const nettoPositive = result.nettoJahresvorteil >= 0;

  return (
    <Card className="p-5">
      <div className="flex items-center gap-2 mb-5">
        <Target className="w-4 h-4 text-[#d72c29]" />
        <h3 className="text-sm font-display font-bold text-[#111111] tracking-wider uppercase">Warum sich die Anlage lohnt</h3>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-stretch">
        <div className="rounded-lg bg-[#f5f5f5] border border-black/10 p-4">
          <p className="text-[10px] text-[#555555] uppercase tracking-wider mb-1">Personal</p>
          <p className="text-2xl font-display font-extrabold text-green-700 whitespace-nowrap">{eurKompakt(result.personaleinsparung)}</p>
          <p className="text-xs text-[#555555] mt-1">
            {num(result.freigesetzteStunden)} freie Bedienerstunden × Lohnkosten/Stunde
          </p>
          <div className="h-1.5 bg-[#f5f5f5] rounded-full overflow-hidden mt-3">
            <div className="h-full bg-green-700" style={{ width: `${Math.min(100, personalPct)}%` }} />
          </div>
        </div>
        <div className="hidden items-center text-[#999999]"><ArrowRight className="w-4 h-4" /></div>
        <div className="rounded-lg bg-green-50 border border-green-700/20 p-4">
          <p className="text-[10px] text-[#555555] uppercase tracking-wider mb-1">Qualität</p>
          <p className="text-2xl font-display font-extrabold text-green-700 whitespace-nowrap">{eurKompakt(result.qualitaetseinsparungGesamt)}</p>
          <p className="text-xs text-[#555555] mt-1">
            weniger Ausschuss × Materialkosten je Werkstück
          </p>
          <div className="h-1.5 bg-[#f5f5f5] rounded-full overflow-hidden mt-3">
            <div className="h-full bg-green-700" style={{ width: `${Math.min(100, qualityPct)}%` }} />
          </div>
        </div>
        <div className="hidden items-center text-[#999999]"><ArrowRight className="w-4 h-4" /></div>
        <div className="rounded-lg bg-slate-500/5 border border-slate-400/15 p-4">
          <p className="text-[10px] text-[#555555] uppercase tracking-wider mb-1">Abzug</p>
          <p className="text-2xl font-display font-extrabold text-[#111111] whitespace-nowrap">− {eurKompakt(result.opexJaehrlich)}</p>
          <p className="text-xs text-[#555555] mt-1">Wartung, Service, Energie</p>
        </div>
        <div className="hidden items-center text-[#999999]"><ArrowRight className="w-4 h-4" /></div>
        <div className={`rounded-lg border p-4 ${nettoPositive ? "bg-green-50 border-green-700/25" : "bg-red-50 border-red-500/25"}`}>
          <p className="text-[10px] text-[#555555] uppercase tracking-wider mb-1">Unter dem Strich</p>
          <p className={`text-2xl font-display font-extrabold whitespace-nowrap ${nettoPositive ? "text-green-700" : "text-red-600"}`}>
            {eurKompakt(result.nettoJahresvorteil)}
          </p>
          <p className="text-xs text-[#555555] mt-1">
            Netto-Jahresvorteil als zentrale Entscheidungszahl
          </p>
        </div>
      </div>
      <p className="text-xs text-[#555555] leading-relaxed mt-4">
        Die Detailkacheln darunter zeigen dieselbe Rechnung noch einmal aufgeschlüsselt:
        Personalentlastung plus Qualitätsvorteil abzüglich laufender Betriebskosten ergibt den Netto-Jahresvorteil.
      </p>
    </Card>
  );
}

function AnnahmenBlock({ result, data }: { result: ROIResult; data: WizardData }) {
  return (
    <Card className="p-5">
      <div className="flex items-center gap-2 mb-4">
        <ClipboardCheck className="w-4 h-4 text-[#d72c29]" />
        <h3 className="text-sm font-display font-bold text-[#111111] tracking-wider uppercase">Was diese Auswertung wirklich aussagt</h3>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="rounded-lg bg-[#f5f5f5] border border-black/10 p-4">
          <div className="flex items-center gap-2 mb-2 text-[#d72c29]">
            <Factory className="w-3.5 h-3.5" />
            <span className="font-semibold">Hart gerechnet</span>
          </div>
          <p className="text-[#555555] leading-relaxed">
            Personalbindung, Materialausschuss, CapEx und OpEx. Diese Werte bilden den ausgewiesenen Netto-Jahresvorteil von {eurKompakt(result.nettoJahresvorteil)}.
          </p>
        </div>
        <div className="rounded-lg bg-[#f5f5f5] border border-black/10 p-4">
          <div className="flex items-center gap-2 mb-2 text-[#111111]">
            <CalendarClock className="w-3.5 h-3.5" />
            <span className="font-semibold">Als Potenzial gezeigt</span>
          </div>
          <p className="text-[#555555] leading-relaxed">
            {num(result.zusaetzlicheMaschinenzeit)} freie Maschinenstunden und bis zu {num(result.moeglicheZusatzteileBeiMix)} Zusatzteile bei gleichem Mix. Nicht im ROI enthalten.
          </p>
        </div>
        <div className="rounded-lg bg-[#f5f5f5] border border-black/10 p-4">
          <div className="flex items-center gap-2 mb-2 text-[#d72c29]">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span className="font-semibold">Nächste Prüfung</span>
          </div>
          <p className="text-[#555555] leading-relaxed">
            Deckungsbeitrag je Gutteil, Nacharbeitskosten und echte Bedienerstrategie prüfen. Lohnkostensteigerung: {data.lohnkostensteigerungProzent.toFixed(1)} % p.a.
          </p>
        </div>
      </div>
    </Card>
  );
}

// ─── Ampel ────────────────────────────────────────────────────────────────────

function AmpelBlock({ result }: { result: ROIResult }) {
  const cfg = {
    gruen: {
      bg: "bg-green-50", border: "border-green-600/30",
      icon: <CheckCircle2 className="w-8 h-8 text-green-700" />,
      headline: "Investition lohnt sich",
      sub: `Amortisation in ${(result.amortisationMonate / 12).toFixed(1)} Jahren — wirtschaftlich attraktiv.`,
      dot: "bg-green-600",
    },
    gelb: {
      bg: "bg-amber-500/10", border: "border-amber-500/40",
      icon: <AlertTriangle className="w-8 h-8 text-amber-400" />,
      headline: "Grenzfall — Prüfung empfohlen",
      sub: `Amortisation in ${(result.amortisationMonate / 12).toFixed(1)} Jahren — vertretbar, aber knapp.`,
      dot: "bg-amber-400",
    },
    rot: {
      bg: "bg-red-500/10", border: "border-red-500/40",
      icon: <XCircle className="w-8 h-8 text-red-400" />,
      headline: result.nettoJahresvorteil <= 0 ? "Investition rechnet sich nicht" : "Lange Amortisationszeit",
      sub: result.nettoJahresvorteil <= 0
        ? "Die laufenden Kosten übersteigen die Einsparungen. Kalkulation prüfen."
        : `Amortisation in ${(result.amortisationMonate / 12).toFixed(1)} Jahren — über 8 Jahren Grenze.`,
      dot: "bg-red-400",
    },
  };
  const c = cfg[result.ampel];

  return (
    <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className={`${c.bg} border ${c.border} rounded-xl p-6 flex items-center gap-5`}>
      <div className="shrink-0">{c.icon}</div>
      <div className="flex-1">
        <h2 className="text-2xl font-display font-extrabold text-[#111111] tracking-wide">{c.headline}</h2>
        <p className="text-sm text-[#555555] mt-1">{c.sub}</p>
      </div>
      <div className="hidden sm:flex items-center gap-3 shrink-0">
        {["gruen","gelb","rot"].map((k) => (
          <div key={k} className={`w-4 h-4 rounded-full transition-all ${
            k === result.ampel
              ? (k === "gruen" ? "bg-green-600 shadow-[0_0_12px_rgba(22,163,74,0.45)]" :
                 k === "gelb"  ? "bg-amber-400  shadow-[0_0_12px_rgba(245,197,24,0.6)]" :
                                 "bg-red-400    shadow-[0_0_12px_rgba(224,80,80,0.6)]")
              : "bg-black/15"
          }`} />
        ))}
      </div>
    </motion.div>
  );
}

// ─── KPI Grid ─────────────────────────────────────────────────────────────────

function KpiGrid({ result, jahre, lohnkostensteigerungProzent }: { result: ROIResult; jahre: number; lohnkostensteigerungProzent: number }) {
  const finalYear = result.projektion[jahre];
  const kpis = [
    { label: "Investition (CapEx)", value: eurKompakt(result.capexGesamt), sub: "einmalig", color: "text-[#111111]" },
    { label: "Betriebskosten/Jahr", value: eurKompakt(result.opexJaehrlich), sub: `${(result.capexGesamt > 0 ? (result.opexJaehrlich / result.capexGesamt * 100).toFixed(1) : 0)} % des CapEx`, color: "text-[#111111]" },
    { label: "Einsparung/Jahr",     value: eurKompakt(result.gesamteinsparungJaehrlich), sub: lohnkostensteigerungProzent > 0 ? `Jahr 1 · wächst +${lohnkostensteigerungProzent.toFixed(1)} %/J.` : "Personal + Qualität", color: "text-green-700" },
    { label: "Netto-Jahresvorteil", value: eurKompakt(result.nettoJahresvorteil), sub: "nach OpEx", color: result.nettoJahresvorteil >= 0 ? "text-green-700" : "text-red-400" },
    { label: "Amortisation",        value: isFinite(result.amortisationMonate) ? `${(result.amortisationMonate / 12).toFixed(1)} J.` : "∞", sub: isFinite(result.amortisationMonate) ? `${Math.round(result.amortisationMonate)} Monate` : "rechnet sich nicht", color: "text-[#111111]" },
    { label: `ROI nach ${jahre} J.`, value: finalYear ? `${finalYear.roiProzent.toFixed(0)} %` : "—", sub: "Return on Investment", color: finalYear && finalYear.roiProzent >= 0 ? "text-green-700" : "text-red-400" },
  ];
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
      {kpis.map(({ label, value, sub, color }) => (
        <motion.div key={label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="bg-white border border-black/10 rounded-xl p-4">
          <p className="text-[10px] text-[#555555] uppercase tracking-wider mb-2">{label}</p>
          <p className={`text-2xl font-display font-extrabold ${color}`}>{value}</p>
          <p className="text-[11px] text-[#999999] mt-0.5">{sub}</p>
        </motion.div>
      ))}
    </div>
  );
}

// ─── Kapitalwert-Chart ────────────────────────────────────────────────────────

function KapitalwertChart({ result, jahre, lohnkostensteigerungProzent }: { result: ROIResult; jahre: number; lohnkostensteigerungProzent: number }) {
  const data = result.projektion.slice(0, jahre + 1).map((p) => ({
    jahr: String(p.jahr),
    "Kapitalwert": Math.round(p.kapitalwert),
  }));
  const min = Math.min(...data.map((d) => d["Kapitalwert"]));
  const max = Math.max(...data.map((d) => d["Kapitalwert"]));

  return (
    <Card>
      <BlockHeader icon={<TrendingUp className="w-4 h-4" />} title="Kapitalwertverlauf (Investitionsabbau)" />
      <div className="p-5">
        <p className="text-xs text-[#555555] mb-4">
          Startet bei −{eurKompakt(result.capexGesamt)} (Invest), steigt durch jährlichen Netto-Vorteil.
          {lohnkostensteigerungProzent > 0
            ? ` Personalersparnis wächst mit ${lohnkostensteigerungProzent.toFixed(1)} % p.a. Lohnkostensteigerung — Kurve beschleunigt sich.`
            : " Konstante Lohnkosten angenommen."}{" "}
          Nulldurchgang = Break-Even.
        </p>
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="kapGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#111111" stopOpacity={0.16} />
                <stop offset="95%" stopColor="#111111" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="kapGradNeg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#d72c29" stopOpacity={0.02} />
                <stop offset="95%" stopColor="#d72c29" stopOpacity={0.22} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" vertical={false} />
            <XAxis dataKey="jahr" tickFormatter={(v) => v === "0" ? "Jahr 0" : `J. ${v}`}
              tick={{ fill: "#555555", fontSize: 11 }} axisLine={{ stroke: "#e5e5e5" }} tickLine={false} />
            <YAxis tickFormatter={(v) => eurKompakt(v)} tick={{ fill: "#555555", fontSize: 11 }}
              axisLine={false} tickLine={false} width={70} domain={[min * 1.05, max * 1.05]} />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: "#999999" }} />
            <ReferenceLine y={0} stroke="#999999" strokeDasharray="4 3"
              label={{ value: "Break-Even", fill: "#555555", fontSize: 10, position: "insideTopRight" }} />
            <Area type="monotone" dataKey="Kapitalwert" stroke="#111111" strokeWidth={2.5}
              fill="url(#kapGrad)"
              dot={(props) => {
                const { cx, cy, payload } = props as {cx:number;cy:number;payload:{Kapitalwert:number}};
                const isBreakEven = Math.abs(payload.Kapitalwert) < result.nettoJahresvorteil * 0.5;
                return isBreakEven
                  ? <circle key={`dot-${cx}`} cx={cx} cy={cy} r={5} fill="#d72c29" stroke="#ffffff" strokeWidth={2} />
                  : <circle key={`dot-${cx}`} cx={cx} cy={cy} r={3} fill="#111111" stroke="#ffffff" strokeWidth={1.5} />;
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

// ─── Einsparungs-Torte ────────────────────────────────────────────────────────

function EinsparungsTorte({ result }: { result: ROIResult }) {
  const pieData = [
    { name: "Personal",  value: Math.max(0, Math.round(result.personaleinsparung)),       color: "#111111" },
    { name: "Qualität",  value: Math.max(0, Math.round(result.qualitaetseinsparungGesamt)), color: "#d72c29" },
  ].filter((d) => d.value > 0);

  return (
    <Card>
      <BlockHeader icon={<BarChart3 className="w-4 h-4" />} title="Einsparungsaufteilung" />
      <div className="p-5">
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80}
              paddingAngle={3} dataKey="value">
              {pieData.map((e, i) => <Cell key={i} fill={e.color} stroke="transparent" />)}
            </Pie>
            <Tooltip formatter={(v) => [eur(Number(v)), ""]}
              contentStyle={{ background: "#ffffff", border: "1px solid rgba(0,0,0,0.1)", borderRadius: "8px", fontSize: "11px", color: "#111111" }} />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: "12px", color: "#555555" }} />
          </PieChart>
        </ResponsiveContainer>
        <div className="space-y-2 mt-2">
          {pieData.map(({ name, value, color }) => {
            const pctVal = result.gesamteinsparungJaehrlich > 0 ? (value / result.gesamteinsparungJaehrlich) * 100 : 0;
            return (
              <div key={name}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: color }} />
                    <span className="text-xs text-[#555555]">{name}</span>
                  </div>
                  <span className="text-xs font-body text-[#111111]">{eur(value)}</span>
                </div>
                <div className="h-1 bg-[#f5f5f5] rounded-full overflow-hidden">
                  <motion.div className="h-full rounded-full" style={{ background: color }}
                    initial={{ width: 0 }} animate={{ width: `${pctVal}%` }}
                    transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}

// ─── OEE Balken ──────────────────────────────────────────────────────────────

function OEEBalken({ result }: { result: ROIResult }) {
  const data = [
    { name: "Verfügbarkeit", ist: +result.verfuegbarkeitIst.toFixed(1),  soll: +result.verfuegbarkeitSoll.toFixed(1) },
    { name: "Leistungsgrad", ist: result.leistungsgradIst,               soll: result.leistungsgradSoll },
    { name: "Qualität",      ist: +result.qualitaetIst.toFixed(1),       soll: +result.qualitaetSoll.toFixed(1) },
    { name: "OEE gesamt",    ist: +result.oeeIst.toFixed(1),             soll: +result.oeeSoll.toFixed(1) },
  ];
  return (
    <Card>
      <BlockHeader icon={<Gauge className="w-4 h-4" />} title="OEE — Ist vs. Soll" />
      <div className="p-5">
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data} barCategoryGap="30%" barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" vertical={false} />
            <XAxis dataKey="name" tick={{ fill: "#555555", fontSize: 10 }} axisLine={{ stroke: "#e5e5e5" }} tickLine={false} />
            <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} tick={{ fill: "#555555", fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip formatter={(v) => [`${v} %`, ""]}
              contentStyle={{ background: "#ffffff", border: "1px solid rgba(0,0,0,0.1)", borderRadius: "8px", fontSize: "11px", color: "#111111" }} />
            <Legend iconType="circle" iconSize={7} wrapperStyle={{ fontSize: "11px", color: "#555555" }} />
            <Bar dataKey="ist"  name="Ist"  fill="#555555" radius={[3,3,0,0]} />
            <Bar dataKey="soll" name="Soll" fill={POSITIVE_GREEN} radius={[3,3,0,0]} />
          </BarChart>
        </ResponsiveContainer>
        <div className="flex items-center justify-center gap-6 mt-3 text-xs">
          <div className="text-center">
            <p className="text-[#555555]">OEE Ist</p>
            <p className="text-2xl font-display font-bold text-[#111111]">{result.oeeIst.toFixed(1)} %</p>
          </div>
          <div className="text-[#999999]">→</div>
          <div className="text-center">
            <p className="text-green-700">OEE Soll</p>
            <p className="text-2xl font-display font-bold text-green-700">{result.oeeSoll.toFixed(1)} %</p>
          </div>
          <div className="text-center">
            <p className="text-[#555555]">Verbesserung</p>
            <p className="text-2xl font-display font-bold text-[#111111]">
              +{(result.oeeSoll - result.oeeIst).toFixed(1)} PP
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}

// ─── Qualitäts Block ──────────────────────────────────────────────────────────

function QualitaetsBlock({ result }: { result: ROIResult }) {
  const relevante = result.werkstueckErgebnisse.filter((w) => w.qualitaetseinsparung > 0);
  if (result.qualitaetseinsparungGesamt <= 0 && relevante.length === 0) return null;

  return (
    <div className="rounded-xl border border-amber-500/30 p-6 relative overflow-hidden"
      style={{ background: "rgba(245,197,24,0.03)", boxShadow: "0 0 40px rgba(245,197,24,0.06)" }}>
      <div className="relative">

        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-400/20 rounded-full px-3 py-1 mb-4">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
          <span className="text-[10px] text-[#d72c29] font-display font-semibold uppercase tracking-widest">Qualitäts-Potential</span>
        </div>

        <h3 className="text-xl font-display font-extrabold text-[#111111] tracking-wide mb-6">
          Konstantere Qualität. Weniger Reklamationen. Mehr Vertrauen.
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Links: große Zahl + Mini-Tabelle */}
          <div>
            <p className="text-[10px] text-amber-400 uppercase tracking-wider mb-1">Direkter Qualitätsvorteil</p>
            <p className="text-4xl font-display font-extrabold text-[#d72c29] mb-5">
              {eur(result.qualitaetseinsparungGesamt)}
            </p>

            <div className="space-y-1">
              <div className="grid grid-cols-3 text-[10px] text-[#999999] uppercase tracking-wider pb-1 border-b border-black/10">
                <span>Werkstück</span>
                <span className="text-center">Ausschuss</span>
                <span className="text-right">Einsparung/J.</span>
              </div>
              {relevante.map((w, i) => (
                <div key={w.id} className="grid grid-cols-3 items-center py-2 border-b border-black/10 text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ background: PRODUCT_COLORS[i % PRODUCT_COLORS.length] }} />
                    <span className="text-[#111111] truncate">{w.name}</span>
                  </div>
                  <span className="text-center font-body text-[#555555]">
                    {pct(w.ausschussIst)} → {pct(w.ausschussSoll)}
                  </span>
                  <span className="text-right font-body font-semibold text-[#d72c29]">
                    {eur(w.qualitaetseinsparung)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Rechts: CTA + Painpoint */}
          <div className="flex flex-col gap-4">
            <div className="p-4 rounded-xl border border-amber-400/20" style={{ background: "rgba(245,197,24,0.06)" }}>
              <p className="text-sm text-[#555555] leading-relaxed">
                Das ist nur der direkte Materialvorteil. Mit integrierter Bildverarbeitung oder SPC-Ausschleusung
                senken unsere Anlagen Ausschussraten auf unter 0,5 %.{" "}
                <span className="font-semibold text-[#111111]">
                  Sprechen Sie uns an — wir zeigen Ihnen, was in Ihrer Fertigung möglich ist.
                </span>
              </p>
            </div>

            <div className="p-4 bg-[#f5f5f5] border border-black/10 rounded-xl">
              <p className="text-xs text-[#555555] leading-relaxed">
                <span className="text-[#111111] font-semibold block mb-1">Was das für Ihre Kunden bedeutet:</span>
                Weniger Lieferprobleme, weniger Nacharbeit, mehr Folgeaufträge — und eine messbar höhere
                Fertigungsqualität, die Sie in Angeboten und Audits belegen können.{" "}
                <span className="text-[#d72c29]">Fragen Sie uns nach integrierten Qualitätssicherungsmodulen.</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Produktion Block ─────────────────────────────────────────────────────────

function ProduktionBlock({ result }: { result: ROIResult }) {
  const reservePositive = result.kapazitaetsreserveSollH >= 0;
  return (
    <Card>
      <BlockHeader icon={<Package className="w-4 h-4" />} title="Was mit der freien Zeit möglich wird" />
      <div className="p-5 space-y-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-[#f5f5f5] rounded-lg p-4 text-center">
            <p className="text-[10px] text-[#555555] uppercase tracking-wider mb-2">Zusätzliche Maschinenzeit</p>
            <p className="text-3xl font-display font-extrabold text-[#d72c29]">
              {num(result.zusaetzlicheMaschinenzeit)}
            </p>
            <p className="text-xs text-[#555555] mt-1">Stunden/Jahr</p>
          </div>
          <div className="bg-[#f5f5f5] rounded-lg p-4 text-center">
            <p className="text-[10px] text-[#555555] uppercase tracking-wider mb-2">Zusätzliche Schichten</p>
            <p className="text-3xl font-display font-extrabold text-[#111111]">
              {num(result.zusaetzlicheMaschinenzeit / 8)}
            </p>
            <p className="text-xs text-[#555555] mt-1">à 8 Stunden</p>
          </div>
          <div className="bg-[#f5f5f5] rounded-lg p-4 text-center">
            <p className="text-[10px] text-[#555555] uppercase tracking-wider mb-2">Zusatzteile bei Mix</p>
            <p className="text-3xl font-display font-extrabold text-[#111111]">
              {num(result.moeglicheZusatzteileBeiMix)}
            </p>
            <p className="text-xs text-[#555555] mt-1">technisches Potenzial</p>
          </div>
          <div className="bg-[#f5f5f5] rounded-lg p-4 text-center">
            <p className="text-[10px] text-[#555555] uppercase tracking-wider mb-2">Kapazitätsdeckung</p>
            <p className={`text-3xl font-display font-extrabold ${reservePositive ? "text-green-700" : "text-red-400"}`}>
              {pct(result.kapazitaetsdeckungSollProzent, 0)}
            </p>
            <p className="text-xs text-[#555555] mt-1">Soll-Laufzeit / Bedarf</p>
          </div>
        </div>

        {result.zusaetzlicheMaschinenzeit > 0 && (
          <div className="flex items-start gap-3 p-4 bg-[#111111]/5 border border-black/10 rounded-lg text-sm text-[#555555]">
            <TrendingUp className="w-3.5 h-3.5 text-[#d72c29] mt-0.5 shrink-0" />
            <span>
              <span className="text-[#d72c29] font-semibold">{num(result.zusaetzlicheMaschinenzeit)} Stunden</span> mehr
              Maschinenkapazität entsprechen rund{" "}
              <span className="text-[#d72c29] font-semibold">{num(result.zusaetzlicheMaschinenzeit / 8)} zusätzlichen Schichten</span> pro Jahr.
              Praktisch heißt das: Rückstände abbauen, Lieferzeiten verkürzen, ungeplante Aufträge puffern oder bei bekanntem Deckungsbeitrag gezielt Mehrumsatz rechnen.
            </span>
          </div>
        )}

        <div className={`rounded-lg border p-4 ${reservePositive ? "bg-[#f5f5f5] border-black/10" : "bg-red-50 border-red-500/25"}`}>
          <div className="flex items-start gap-3">
            {reservePositive
              ? <ClipboardCheck className="w-4 h-4 text-[#111111] mt-0.5 shrink-0" />
              : <AlertTriangle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
            }
            <div>
              <p className={`text-sm font-semibold ${reservePositive ? "text-[#111111]" : "text-red-700"}`}>
                {reservePositive ? "Der eingegebene Teilemix passt in die Soll-Kapazität." : "Der eingegebene Teilemix übersteigt die Soll-Kapazität."}
              </p>
              <p className="text-xs text-[#555555] mt-1 leading-relaxed">
                Benötigt werden {num(result.benoetigteMaschinenstunden)} Maschinenstunden/Jahr.
                Verfügbar sind {num(result.laufzeitSollH)} Stunden/Jahr.
                Reserve: {num(result.kapazitaetsreserveSollH)} Stunden/Jahr.
                Die möglichen Zusatzteile sind nicht im ROI enthalten, weil dafür Deckungsbeitrag oder Marge fehlen.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

// ─── Personal Block ───────────────────────────────────────────────────────────

function PersonalBlock({ result, data }: { result: ROIResult; data: WizardData }) {
  const { betrieb, roboterSoll } = data;
  const positiv = result.personaleinsparung >= 0;
  return (
    <div className={`rounded-xl border p-6 relative overflow-hidden ${positiv ? "bg-white border-black/10" : "bg-red-50 border-red-500/30"}`}>

      <div className="relative">
        <div className="flex items-center gap-2 mb-5">
          <Users className="w-4 h-4 text-[#d72c29]" />
          <h3 className="text-sm font-display font-bold text-[#111111] tracking-wider uppercase">Personal wird von Maschinenbindung entlastet</h3>
        </div>

        {/* Hero-Zahl */}
        <div className="flex flex-col sm:flex-row sm:items-end gap-6 mb-4">
          <div>
            <p className="text-xs text-[#555555] uppercase tracking-[0.15em] mb-1">Personalentlastung / Jahr</p>
            <p className={`text-5xl font-display font-extrabold tracking-tight ${positiv ? "text-green-700" : "text-red-400"}`}>
              {eur(result.personaleinsparung)}
            </p>
            <p className="text-sm text-[#555555] mt-2 max-w-sm leading-relaxed">
              Die dargestellten Werte verdeutlichen, wie sich produktive Kapazitäten im Unternehmen verschieben und erweitern lassen. Das schafft Spielraum für mehr Qualität, stabilere Abläufe und weiteres Wachstum im Tagesgeschäft.
            </p>
          </div>
          <div className="flex gap-4 pb-1">
            <div className="text-center">
              <p className="text-[10px] text-[#555555] uppercase tracking-wider mb-1">Ist</p>
              <p className="text-xl font-display font-bold text-[#111111]">{num(result.laborStundenIst)} h/J.</p>
              <p className="text-xs text-[#999999]">{eur(result.laborKostenIst)}/J.</p>
            </div>
            <div className="flex items-center text-[#999999] text-lg pb-3">→</div>
            <div className="text-center">
              <p className="text-[10px] text-green-700 uppercase tracking-wider mb-1">Soll</p>
              <p className="text-xl font-display font-bold text-green-700">{num(result.laborStundenSoll)} h/J.</p>
              <p className="text-xs text-[#999999]">{eur(result.laborKostenSoll)}/J.</p>
            </div>
          </div>
        </div>

        {/* Formel-Aufschlüsselung */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-[#f5f5f5] rounded-xl border border-black/10 mb-2">
          <div>
            <p className="text-[10px] text-[#555555] uppercase tracking-wider mb-1">Personalentlastung</p>
            <p className="text-base font-display font-bold text-[#111111]">{eur(result.personaleinsparung)}</p>
            <p className="text-[11px] text-[#999999] mt-0.5">{num(result.freigesetzteStunden)} h weniger Bindung</p>
          </div>
          <div>
            <p className="text-[10px] text-amber-400 uppercase tracking-wider mb-1">Qualität</p>
            <p className="text-base font-display font-bold text-green-700">{eur(result.qualitaetseinsparungGesamt)}</p>
            <p className="text-[11px] text-[#999999] mt-0.5">Ausschussreduktion × Material</p>
          </div>
          <div className="sm:border-l sm:border-black/10 sm:pl-3">
            <p className="text-[10px] text-[#555555] uppercase tracking-wider mb-1">− Betriebskosten</p>
            <p className="text-base font-display font-bold text-[#555555]">− {eur(result.opexJaehrlich)}</p>
            <p className="text-[11px] text-[#999999] mt-0.5">Wartung & Service/Jahr</p>
          </div>
        </div>

        {/* Schichtmodell */}
        <div className="grid grid-cols-2 gap-3 pt-4 border-t border-black/10">
          <div className="p-3 bg-[#f5f5f5] border border-black/10 rounded-lg">
            <p className="text-[10px] text-[#555555] uppercase tracking-wider mb-1.5">Schichtbetrieb Ist</p>
            <p className="text-sm font-body text-[#111111]">{betrieb.schichten}× {betrieb.stundenProSchicht} h · {betrieb.arbeitstage} T/J.</p>
            <p className="text-[11px] text-[#555555]">{betrieb.anwesenheitProzent} % Anwesenheit</p>
          </div>
          <div className="p-3 bg-[#f5f5f5] border border-black/10 rounded-lg">
            <p className="text-[10px] text-green-700 uppercase tracking-wider mb-1.5">Schichtbetrieb Soll</p>
            <p className="text-sm font-body text-[#111111]">{roboterSoll.betriebstageProWoche}×/Wo · {roboterSoll.stundenProTag} h/Tag</p>
            <p className="text-[11px] text-[#555555]">{roboterSoll.anwesenheitProzent} % Anwesenheit · verteilt auf {roboterSoll.maschinenProBediener} Maschinen</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── PDF Export ───────────────────────────────────────────────────────────────

async function exportPDF(lead: LeadData, result: ROIResult, data: WizardData, jahre: number) {
  const { jsPDF } = await import("jspdf");
  const logoData = await fetch("/vke-logo-transparent.png")
    .then((res) => res.blob())
    .then((blob) => new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    }))
    .catch(() => null);

  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const W = pdf.internal.pageSize.getWidth();
  const H = pdf.internal.pageSize.getHeight();
  const margin = 14;
  let y = 26;
  let page = 1;
  const finalYear = result.projektion[jahre];

  const header = () => {
    pdf.setFillColor(255, 255, 255);
    pdf.rect(0, 0, W, H, "F");
    if (logoData) pdf.addImage(logoData, "PNG", 10, 7, 48, 7.6);
    pdf.setFontSize(7.5);
    pdf.setTextColor(85, 85, 85);
    pdf.text("VKE GmbH & Co. KG", W - 10, 7.5, { align: "right" });
    pdf.text("Osterwiesenstraße 35", W - 10, 11.5, { align: "right" });
    pdf.text("D-73574 Iggingen", W - 10, 15.5, { align: "right" });
    pdf.setFillColor(215, 44, 41);
    pdf.rect(0, 20, W, 0.7, "F");
  };

  const footer = () => {
    pdf.setFillColor(245, 245, 245);
    pdf.rect(0, H - 10, W, 10, "F");
    pdf.setFontSize(7);
    pdf.setTextColor(85, 85, 85);
    pdf.text(`ROI-Analyse Roboterautomatisierung · ${lead.firma}`, 10, H - 4);
    pdf.text(`Seite ${page}`, W - 10, H - 4, { align: "right" });
  };

  const newPage = () => {
    footer();
    pdf.addPage();
    page++;
    header();
    y = 28;
  };

  const ensure = (height: number) => {
    if (y + height > H - 16) newPage();
  };

  const text = (value: string, x: number, yy: number, size = 10, color: [number, number, number] = [17, 17, 17], style: "normal" | "bold" = "normal") => {
    pdf.setFont("helvetica", style);
    pdf.setFontSize(size);
    pdf.setTextColor(...color);
    pdf.text(value, x, yy);
  };

  const paragraph = (value: string, x: number, width: number, size = 9) => {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(size);
    pdf.setTextColor(85, 85, 85);
    const lines = pdf.splitTextToSize(value, width);
    pdf.text(lines, x, y);
    y += lines.length * 4.5;
  };

  const card = (x: number, yy: number, w: number, h: number, label: string, value: string, sub: string, green = false) => {
    pdf.setFillColor(green ? 236 : 245, green ? 253 : 245, green ? 243 : 245);
    pdf.setDrawColor(green ? 22 : 220, green ? 128 : 220, green ? 58 : 220);
    pdf.roundedRect(x, yy, w, h, 2.5, 2.5, "FD");
    text(label.toUpperCase(), x + 4, yy + 7, 7, [85, 85, 85]);
    text(value, x + 4, yy + 16, 16, green ? [22, 128, 58] : [17, 17, 17], "bold");
    text(sub, x + 4, yy + 24, 7.5, [120, 120, 120]);
  };

  header();
  text("ROI-Analyse Roboterautomatisierung", margin, y, 18, [17, 17, 17], "bold");
  y += 8;
  text(`${lead.name} · ${lead.firma} · ${lead.branche || "Produzierendes Gewerbe"}`, margin, y, 9, [85, 85, 85]);
  y += 10;

  const positive = result.nettoJahresvorteil >= 0 && result.ampel !== "rot";
  text(positive ? "Investition lohnt sich" : "Investition prüfen", margin, y, 15, positive ? [22, 128, 58] : [215, 44, 41], "bold");
  y += 7;
  paragraph(`Amortisation: ${amortText(result)}. Die Rechnung basiert auf Personalentlastung, direktem Materialvorteil durch weniger Ausschuss und abgezogenen Betriebskosten. Freie Kapazität wird separat gezeigt und erst monetarisiert, wenn ein Deckungsbeitrag bekannt ist.`, margin, W - margin * 2);
  y += 5;

  const cw = (W - margin * 2 - 9) / 4;
  card(margin, y, cw, 30, "Netto-Vorteil/Jahr", eurKompakt(result.nettoJahresvorteil), "Personal + Qualität - OpEx", result.nettoJahresvorteil >= 0);
  card(margin + cw + 3, y, cw, 30, `Kapitalwert ${jahre} J.`, finalYear ? eurKompakt(finalYear.kapitalwert) : "-", "kumuliert nach Invest", !!finalYear && finalYear.kapitalwert >= 0);
  card(margin + (cw + 3) * 2, y, cw, 30, "Haupttreiber", strongestDriver(result) === "Personalentlastung" ? "Personal" : strongestDriver(result), "größter Nutzenblock");
  card(
    margin + (cw + 3) * 3,
    y,
    cw,
    30,
    "Freie Zeit",
    result.zusaetzlicheMaschinenzeit > 0 ? `${num(result.zusaetzlicheMaschinenzeit)} h/J.` : "keine Reserve",
    result.zusaetzlicheMaschinenzeit > 0 ? "Maschinenkapazität" : "Soll-Kapazität genutzt"
  );
  y += 40;

  ensure(44);
  text("Warum sich die Anlage lohnt", margin, y, 13, [17, 17, 17], "bold");
  y += 7;
  const bw = (W - margin * 2 - 9) / 4;
  card(margin, y, bw, 30, "Personal", eurKompakt(result.personaleinsparung), `${num(result.freigesetzteStunden)} freie Bedienerstunden`, true);
  card(margin + bw + 3, y, bw, 30, "Qualität", eurKompakt(result.qualitaetseinsparungGesamt), "Ausschuss x Material", true);
  card(margin + (bw + 3) * 2, y, bw, 30, "Abzug", `- ${eurKompakt(result.opexJaehrlich)}`, "Wartung, Service, Energie");
  card(margin + (bw + 3) * 3, y, bw, 30, "Unter dem Strich", eurKompakt(result.nettoJahresvorteil), "Netto-Jahresvorteil", result.nettoJahresvorteil >= 0);
  y += 40;

  ensure(48);
  text("Kapazität und Bedienerzeit", margin, y, 13, [17, 17, 17], "bold");
  y += 7;
  card(margin, y, 42, 28, "Bedienerzeit Ist", `${num(result.laborStundenIst)} h/J.`, eur(result.laborKostenIst));
  card(margin + 45, y, 42, 28, "Bedienerzeit Soll", `${num(result.laborStundenSoll)} h/J.`, eur(result.laborKostenSoll), true);
  card(margin + 90, y, 42, 28, "Zusatzzeit", `${num(result.zusaetzlicheMaschinenzeit)} h/J.`, `${num(result.zusaetzlicheMaschinenzeit / 8)} Schichten`);
  card(margin + 135, y, 42, 28, "Kapazitätsdeckung", pct(result.kapazitaetsdeckungSollProzent, 0), "Soll-Laufzeit / Bedarf", result.kapazitaetsreserveSollH >= 0);
  y += 38;

  ensure(34);
  text("Eingaben und Annahmen", margin, y, 13, [17, 17, 17], "bold");
  y += 7;
  paragraph(`Ist: ${data.betrieb.schichten} Schicht(en), ${data.betrieb.stundenProSchicht} h/Schicht, ${data.betrieb.arbeitstage} Arbeitstage/Jahr, ${data.betrieb.anwesenheitProzent} % Anwesenheit, ${eur(data.betrieb.lohnkosten)}/h. Soll: ${data.roboterSoll.betriebstageProWoche} Tage/Woche, ${data.roboterSoll.stundenProTag} h/Tag, ${data.roboterSoll.anwesenheitProzent} % Anwesenheit, verteilt auf ${data.roboterSoll.maschinenProBediener} Maschinen.`, margin, W - margin * 2);
  y += 4;

  newPage();
  text("Werkstücke und Qualitätsvorteil", margin, y, 13, [17, 17, 17], "bold");
  y += 8;
  text("Werkstück", margin, y, 7.5, [85, 85, 85], "bold");
  text("Volumen", margin + 38, y, 7.5, [85, 85, 85], "bold");
  text("Zyklus", margin + 66, y, 7.5, [85, 85, 85], "bold");
  text("Material", margin + 92, y, 7.5, [85, 85, 85], "bold");
  text("Ausschuss", margin + 122, y, 7.5, [85, 85, 85], "bold");
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(7.5);
  pdf.setTextColor(85, 85, 85);
  pdf.text("Einsparung/Jahr", W - margin - 4, y, { align: "right" });
  y += 5;
  for (const w of result.werkstueckErgebnisse) {
    ensure(8);
    text(w.name, margin, y, 7.5);
    text(num(w.jahresvolumen), margin + 38, y, 7.5, [85, 85, 85]);
    text(`${num(w.zykluszeit)} min`, margin + 66, y, 7.5, [85, 85, 85]);
    text(eur(w.materialkosten), margin + 92, y, 7.5, [85, 85, 85]);
    text(`${pct(w.ausschussIst)} -> ${pct(w.ausschussSoll)}`, margin + 122, y, 7.5, [85, 85, 85]);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7.5);
    pdf.setTextColor(17, 17, 17);
    pdf.text(eur(w.qualitaetseinsparung), W - margin - 4, y, { align: "right" });
    y += 7;
  }

  footer();
  pdf.save(`ROI-Roboterzelle-${lead.firma.replace(/\s+/g, "_")}.pdf`);
}

// ─── Main Component ───────────────────────────────────────────────────────────

interface Props {
  result:  ROIResult;
  data:    WizardData;
  lead:    LeadData;
  jahre:   number;
  onJahreChange: (j: number) => void;
}

export function ResultsDashboard({ result, data, lead, jahre, onJahreChange }: Props) {
  const [downloading, setDownloading] = useState(false);
  const [downloaded,  setDownloaded]  = useState(false);
  const [pdfError, setPdfError] = useState("");

  async function handlePDF() {
    setPdfError("");
    setDownloading(true);
    try { await exportPDF(lead, result, data, jahre); setDownloaded(true); }
    catch (error) {
      console.error(error);
      setPdfError("PDF konnte nicht erstellt werden. Bitte Seite neu laden und erneut versuchen.");
    }
    finally { setDownloading(false); }
  }

  return (
    <div id="results-export" className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-black/10 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-[#111111] tracking-wide">
            ROI-Analyse — {lead.firma}
          </h2>
          <p className="text-sm text-[#555555] mt-0.5">
            {lead.name} · {lead.branche || "Produzierendes Gewerbe"} ·{" "}
            {data.werkstuecke.length} Werkstück{data.werkstuecke.length !== 1 ? "e" : ""}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* Betrachtungszeitraum */}
          <div className="flex items-center gap-2 bg-[#f5f5f5] border border-black/10 rounded-lg p-2">
            <span className="text-xs text-[#555555] whitespace-nowrap">Zeitraum:</span>
            <div className="flex">
              {[3,5,7,10].map((j) => (
                <button key={j} onClick={() => onJahreChange(j)}
                  className={`px-3 py-1 text-xs font-body rounded transition-colors ${
                    jahre === j ? "bg-[#111111] text-white font-bold" : "text-[#555555] hover:text-[#111111]"
                  }`}>
                  {j} J.
                </button>
              ))}
            </div>
          </div>
          <Button onClick={handlePDF} disabled={downloading}
            className="bg-[#111111] hover:bg-[#111111] text-white font-bold text-xs tracking-wider uppercase h-9 px-4 font-display">
            {downloading ? <><Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />Generiert...</>
              : downloaded ? <><CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />PDF</>
              : <><Download className="w-3.5 h-3.5 mr-1.5" />PDF</>
            }
          </Button>
        </div>
        {pdfError && (
          <p className="text-xs text-[#d72c29] sm:col-span-2">{pdfError}</p>
        )}
      </div>

      {/* Ampel */}
      <AmpelBlock result={result} />

      {/* Management-Fazit — wichtigste Entscheidung zuerst */}
      <ExecutiveSummary result={result} jahre={jahre} />

      {/* Harte Nutzenbrücke */}
      <NutzenBridge result={result} />

      {/* Personalkennzahlen — Kernaussage, prominent */}
      <PersonalBlock result={result} data={data} />

      {/* Qualitätsvorteil — USP */}
      <QualitaetsBlock result={result} />

      {/* KPIs */}
      <KpiGrid result={result} jahre={jahre} lohnkostensteigerungProzent={data.lohnkostensteigerungProzent} />

      {/* Charts Row */}
      <KapitalwertChart result={result} jahre={jahre} lohnkostensteigerungProzent={data.lohnkostensteigerungProzent} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <EinsparungsTorte result={result} />
        <OEEBalken result={result} />
      </div>

      {/* Produktionskennzahlen */}
      <ProduktionBlock result={result} />

      {/* Annahmen und Grenzen */}
      <AnnahmenBlock result={result} data={data} />

    </div>
  );
}
