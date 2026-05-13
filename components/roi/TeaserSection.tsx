"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, Factory, TrendingUp, Clock, AlertCircle, Zap, Lock, Loader2, Phone, Check, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToggleGroup } from "./InputComponents";
import { berechneTeaserEinsparung, eur, eurKompakt } from "./formulas";
import type { TeaserInputs, LeadData } from "./types";

const FREE_EMAIL_DOMAINS = new Set([
  "gmail.com","yahoo.com","hotmail.com","outlook.com","aol.com","icloud.com",
  "protonmail.com","proton.me","gmx.de","gmx.net","web.de","t-online.de",
  "freenet.de","live.com","msn.com","yahoo.de","yahoo.co.uk","googlemail.com",
]);
function isBusinessEmail(e: string) {
  const d = e.split("@")[1]?.toLowerCase();
  return !!d && !FREE_EMAIL_DOMAINS.has(d);
}

const BRANCHEN = [
  "Maschinenbau","Automobilindustrie","Elektroindustrie","Metallverarbeitung",
  "Kunststoffverarbeitung","Lebensmittelproduktion","Chemie / Pharma",
  "Holzverarbeitung","Medizintechnik","Luft- und Raumfahrt","Sonstiges",
];

// ─── Zellentypen ──────────────────────────────────────────────────────────────

const ZELLEN = [
  {
    id: "cobot",
    name: "COBOT-Zelle",
    badge: "Einstieg",
    preis: 80000,
    sub: "Ohne Schutzzaun · Mensch-Roboter-Kollaboration",
    features: [
      "Kollaborativer Roboter (COBOT)",
      "Einfachgreifer",
      "Werkstückspeicher bis 20 Stk.*",
      "Keine Schutzeinhausung erforderlich",
      "Inbetriebnahme & Online-Schulung",
    ],
    accentBorder:    "border-black/10",
    accentBg:        "bg-white",
    accentBorderAct: "border-[#111111]",
    accentBgAct:     "bg-[#f5f5f5]",
    badgeCls:        "bg-[#f5f5f5] text-[#111111] border-black/10",
    dotCls:          "bg-[#d72c29]",
    priceCls:        "text-[#111111]",
    glowColor:       "rgba(0,0,0,0.10)",
  },
  {
    id: "standard",
    name: "Roboterzelle Standard",
    badge: "Empfohlen",
    preis: 175000,
    sub: "Vollständige Einhausung · Hochleistungsbetrieb",
    features: [
      "Industrieroboter + Schutzeinhausung",
      "Doppelgreifer",
      "Zu-/Abführung 2 KLT-Boxen oder Schubladensystem bis 50 Stk.*",
      "SPC-Ausschleusung",
      "Steuerung, Software & Schulung",
    ],
    accentBorder:    "border-black/10",
    accentBg:        "bg-white",
    accentBorderAct: "border-[#111111]",
    accentBgAct:     "bg-[#f5f5f5]",
    badgeCls:        "bg-[#f5f5f5] text-[#111111] border-black/10",
    dotCls:          "bg-[#d72c29]",
    priceCls:        "text-[#111111]",
    glowColor:       "rgba(0,0,0,0.10)",
  },
  {
    id: "premium",
    name: "Roboterzelle Advanced",
    badge: "Erweitert",
    preis: 210000,
    sub: "Wie Standard + DMC-Laser oder erweiterter Speicher",
    features: [
      "Industrieroboter + Schutzeinhausung",
      "Doppelgreifer",
      "DMC-Laser (Teilemarkierung) oder",
      "Speicher bis 50 Werkstücke (je nach Größe)*",
      "Steuerung, Software & Schulung",
    ],
    accentBorder:    "border-black/10",
    accentBg:        "bg-white",
    accentBorderAct: "border-[#111111]",
    accentBgAct:     "bg-[#f5f5f5]",
    badgeCls:        "bg-[#f5f5f5] text-[#111111] border-black/10",
    dotCls:          "bg-[#d72c29]",
    priceCls:        "text-[#111111]",
    glowColor:       "rgba(0,0,0,0.10)",
  },
] as const;

interface TeaserSectionProps {
  onLeadSuccess: (lead: LeadData, investition: number) => void;
}

export function TeaserSection({ onLeadSuccess }: TeaserSectionProps) {
  const [teaser, setTeaser] = useState<TeaserInputs>({
    schichten: 1, lohnkosten: 35, investition: 150000,
  });
  const [showLead, setShowLead] = useState(false);

  const { einsparungJahr, amortisationMonate } = berechneTeaserEinsparung(teaser);
  const amortisationJahre = amortisationMonate / 12;

  return (
    <div className="relative overflow-hidden">
      {/* Grid background */}
      <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-[#111111]/4 blur-[100px] rounded-full pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        {/* Hero */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-white border border-black/10 rounded-full px-4 py-1.5 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[#111111] animate-pulse" />
            <span className="text-xs text-[#555555] uppercase tracking-[0.15em]">ROI Rechner Roboterautomation</span>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-extrabold text-[#111111] tracking-tight leading-[1.04] mb-6">
            Rechnet sich eine<br />
            <span className="text-[#d72c29]">Roboterzelle</span> für Sie?
          </h1>
          <p className="max-w-2xl mx-auto text-base md:text-lg text-[#555555] font-body leading-relaxed">
            Geben Sie drei Eckdaten ein — und sehen Sie sofort, welche Einsparungen realistisch sind.
            Die vollständige Analyse inkl. OEE, Qualitäts- und Personalauswertung folgt danach.
          </p>
        </div>

        {/* Zellentypen — Richtwerte */}
        <div className="max-w-5xl mx-auto mb-10">
          <div className="text-center mb-5">
            <p className="text-xs text-[#555555] uppercase tracking-[0.2em]">
              Orientierung — was kostet eine Roboterzelle?
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {ZELLEN.map((z) => {
              const active = teaser.investition === z.preis;
              return (
                <motion.button
                  key={z.id}
                  onClick={() => setTeaser((t) => ({ ...t, investition: z.preis }))}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  className={`text-left rounded-xl border backdrop-blur-sm p-5 transition-all duration-200 w-full h-full flex flex-col ${
                    active
                      ? `${z.accentBgAct} ${z.accentBorderAct}`
                      : `${z.accentBg} ${z.accentBorder} hover:${z.accentBorderAct}`
                  }`}
                  style={{
                    boxShadow: active ? `0 0 28px ${z.glowColor}, inset 0 1px 0 rgba(255,255,255,0.04)` : `inset 0 1px 0 rgba(255,255,255,0.03)`,
                  }}
                >
                  {/* Badge + aktiv-Indikator */}
                  <div className="flex items-center justify-between mb-3">
                    <span className={`text-[10px] font-display font-semibold uppercase tracking-widest px-2.5 py-1 rounded-full border ${z.badgeCls}`}>
                      {z.badge}
                    </span>
                    {active && (
                      <span className="flex items-center gap-1 text-[10px] text-[#d72c29] font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />Ausgewählt
                      </span>
                    )}
                  </div>

                  {/* Titel */}
                  <h3 className="font-display font-extrabold text-[#111111] text-base tracking-wide leading-tight mb-1">
                    {z.name}
                  </h3>
                  <p className="text-[11px] text-[#555555] mb-4 leading-snug">{z.sub}</p>

                  {/* Feature-Liste */}
                  <ul className="space-y-1.5 mb-5">
                    {z.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <span className={`mt-0.5 w-3.5 h-3.5 rounded-full ${z.dotCls} flex items-center justify-center shrink-0 opacity-80`}>
                          <Check className="w-2 h-2 text-white" strokeWidth={3} />
                        </span>
                        <span className="text-[12px] text-[#555555] leading-snug">{f}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Preis */}
                  <div className="mt-auto flex items-end justify-between gap-4 pt-4 border-t border-black/10">
                    <div>
                      <p className="text-[10px] text-[#999999] uppercase tracking-wider mb-0.5">ab Richtwert*</p>
                      <p className={`text-2xl font-display font-extrabold ${z.priceCls} tracking-tight whitespace-nowrap leading-none`}>
                        {z.preis.toLocaleString("de-DE")} €
                      </p>
                    </div>
                    {!active && (
                      <span className="text-[11px] text-[#999999] flex items-center gap-1">
                        Übernehmen <ChevronRight className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                </motion.button>
              );
            })}
          </div>

          <p className="text-center text-[10px] text-[#999999] mt-3">
            * Unverbindliche Richtwerte inkl. Inbetriebnahme. Je nach Werkstückgröße und Anforderung kann der tatsächliche Preis abweichen.
            Kein verbindliches Angebot.
          </p>
        </div>

        {/* Teaser Calculator */}
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Inputs */}
          <div className="bg-white border border-black/10 rounded-xl p-6 space-y-6">
            <h2 className="text-sm font-display font-bold text-[#555555] uppercase tracking-widest">Ihre Ausgangssituation</h2>

            {/* Schichten */}
            <div className="space-y-2">
              <Label className="text-sm text-[#111111] font-body flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-[#d72c29]/70" />
                Schichtbetrieb heute
              </Label>
              <ToggleGroup
                options={[
                  { value: 1 as const, label: "1 Schicht" },
                  { value: 2 as const, label: "2 Schichten" },
                  { value: 3 as const, label: "3 Schichten" },
                ]}
                value={teaser.schichten}
                onChange={(v) => setTeaser((t) => ({ ...t, schichten: v }))}
              />
            </div>

            {/* Lohnkosten */}
            <div className="space-y-2">
              <Label className="text-sm text-[#111111] font-body flex items-center gap-2">
                <span className="text-[#d72c29]/70 text-base font-body">€</span>
                Bruttolohn inkl. Nebenkosten
              </Label>
              <div className="flex items-center gap-3">
                <input
                  type="range" min={20} max={120} step={1}
                  value={teaser.lohnkosten}
                  onChange={(e) => setTeaser((t) => ({ ...t, lohnkosten: Number(e.target.value) }))}
                  className="flex-1 h-1.5 rounded-full appearance-none bg-[#e6e6e6] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#111111] cursor-pointer"
                />
                <span className="font-body text-[#d72c29] w-20 text-right text-sm">{teaser.lohnkosten} €/Std</span>
              </div>
              <div className="flex justify-between text-[11px] text-[#999999]">
                <span>20 €/Std</span><span>120 €/Std</span>
              </div>
            </div>

            {/* Investition */}
            <div className="space-y-2">
              <Label className="text-sm text-[#111111] font-body flex items-center gap-2">
                <Factory className="w-3.5 h-3.5 text-[#d72c29]/70" />
                Geplante Investitionssumme
              </Label>
              <div className="flex items-center gap-3">
                <input
                  type="range" min={20000} max={1000000} step={10000}
                  value={teaser.investition}
                  onChange={(e) => setTeaser((t) => ({ ...t, investition: Number(e.target.value) }))}
                  className="flex-1 h-1.5 rounded-full appearance-none bg-[#e6e6e6] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#111111] cursor-pointer"
                />
                <span className="font-body text-[#d72c29] w-24 text-right text-sm">{eurKompakt(teaser.investition)}</span>
              </div>
              <div className="flex justify-between text-[11px] text-[#999999]">
                <span>20 T€</span><span>1 Mio. €</span>
              </div>
            </div>
          </div>

          {/* Live Result */}
          <div className="flex flex-col gap-4">
            <div className="bg-white border border-black/10 rounded-xl p-6 flex-1 relative overflow-hidden">
              <div className="absolute inset-0 bg-transparent pointer-events-none" />
              <div className="relative">
                <p className="text-xs text-[#555555] uppercase tracking-[0.15em] mb-2">
                  Geschätzte Personaleinsparung
                </p>
                <div className="text-5xl font-display font-extrabold text-[#d72c29] tracking-tight leading-none mb-1">
                  {eurKompakt(einsparungJahr)}
                </div>
                <p className="text-sm text-[#555555] mb-5">pro Jahr (konservative Schätzung)</p>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-[#f5f5f5] rounded-lg p-3">
                    <p className="text-[10px] text-[#555555] mb-1 uppercase tracking-wider">Amortisation</p>
                    <p className="text-xl font-display font-bold text-[#111111]">
                      {isFinite(amortisationMonate) ? `${amortisationJahre.toFixed(1)} J.` : "—"}
                    </p>
                    <p className="text-[10px] text-[#999999]">
                      {isFinite(amortisationMonate) ? `${Math.round(amortisationMonate)} Monate` : "Invest zu hoch"}
                    </p>
                  </div>
                  <div className="bg-[#f5f5f5] rounded-lg p-3">
                    <p className="text-[10px] text-[#555555] mb-1 uppercase tracking-wider">5-Jahres-Vorteil</p>
                    <p className="text-xl font-display font-bold text-[#111111]">
                      {eurKompakt(Math.max(0, einsparungJahr * 5 - teaser.investition))}
                    </p>
                    <p className="text-[10px] text-[#999999]">nach Abzug Investition</p>
                  </div>
                </div>

                <div className="mt-4 p-3 bg-[#f5f5f5] border border-black/10 rounded-lg">
                  <div className="flex items-start gap-2">
                    <TrendingUp className="w-3.5 h-3.5 text-[#555555] mt-0.5 shrink-0" />
                    <p className="text-xs text-[#555555] leading-relaxed">
                      Basiert nur auf <span className="text-[#555555]">Personalkosten</span>.
                      Die vollständige Analyse berücksichtigt zusätzlich{" "}
                      <span className="text-[#d72c29]">OEE-Verbesserung</span>,{" "}
                      <span className="text-[#d72c29]">Ausschussreduktion</span> und{" "}
                      <span className="text-[#555555]">zusätzliche Maschinenkapazität</span>.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* CTA */}
            {!showLead && (
              <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
                <Button
                  onClick={() => setShowLead(true)}
                  className="w-full h-14 bg-[#111111] hover:bg-[#111111] text-white font-bold text-sm tracking-wider uppercase font-display group"
                >
                  <Lock className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" />
                  Vollständige Analyse freischalten
                  <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </Button>
              </motion.div>
            )}
          </div>
        </div>

        {/* Lead Form */}
        <AnimatePresence>
          {showLead && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="max-w-2xl mx-auto mt-8"
            >
              <LeadFormInline onSuccess={(lead) => onLeadSuccess(lead, teaser.investition)} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ─── Lead-Formular (inline) ───────────────────────────────────────────────────

function LeadFormInline({ onSuccess }: { onSuccess: (lead: LeadData) => void }) {
  const [form, setForm]     = useState<LeadData>({ name: "", email: "", firma: "", branche: "", telefon: "" });
  const [errors, setErrors] = useState<Partial<LeadData>>({});
  const [loading, setLoading]       = useState(false);
  const [serverError, setServerError] = useState("");
  const [isDuplicate, setIsDuplicate] = useState(false);

  function validate() {
    const e: Partial<LeadData> = {};
    if (!form.name.trim())  e.name  = "Erforderlich";
    if (!form.email.trim()) e.email = "Erforderlich";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Ungültige E-Mail";
    else if (!isBusinessEmail(form.email)) e.email = "Bitte geschäftliche E-Mail verwenden";
    if (!form.firma.trim()) e.firma = "Erforderlich";
    if (!form.telefon.trim()) e.telefon = "Erforderlich";
    else if (!/^[+\d\s\-/()]{6,}$/.test(form.telefon.trim())) e.telefon = "Ungültige Telefonnummer";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true); setServerError(""); setIsDuplicate(false);
    try {
      const res  = await fetch("/api/lead", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        if (data.isDuplicate) setIsDuplicate(true);
        throw new Error(data.error || "Fehler");
      }
      onSuccess(form);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Unbekannter Fehler");
    } finally {
      setLoading(false);
    }
  }

  const field = (key: keyof LeadData, label: string, placeholder: string, type = "text") => (
    <div className="space-y-1.5">
      <Label className="text-xs text-[#555555] uppercase tracking-wider font-body">{label}</Label>
      <Input type={type} placeholder={placeholder} value={form[key]}
        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
        className={`bg-[#f5f5f5] border-black/10 text-[#111111] placeholder:text-[#999999] focus:border-[#111111] h-10 ${errors[key] ? "border-red-500" : ""}`}
      />
      {errors[key] && <p className="text-xs text-red-400 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors[key]}</p>}
    </div>
  );

  return (
    <div className="bg-white border border-black/10 rounded-xl p-6 md:p-8">
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 bg-[#111111]/10 border border-black/10 rounded-full px-4 py-1.5 mb-3">
          <Zap className="w-3.5 h-3.5 text-[#d72c29]" />
          <span className="text-xs text-[#d72c29] font-medium uppercase tracking-wider">Vollständige Analyse freischalten</span>
        </div>
        <h3 className="text-xl font-display font-bold text-[#111111] tracking-wide mb-1">Kostenlos & ohne Verpflichtung</h3>
        <p className="text-sm text-[#555555]">Einmalig pro Unternehmen · DSGVO-konform · Kein Spam</p>
      </div>

      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {field("name",  "Vollständiger Name",   "Max Mustermann")}
          {field("email", "Geschäftliche E-Mail", "max@firma.de", "email")}
          {field("firma", "Unternehmen",          "Mustermann GmbH")}
          <div className="space-y-1.5">
            <Label className="text-xs text-[#555555] uppercase tracking-wider font-body">Branche</Label>
            <select value={form.branche} onChange={(e) => setForm((f) => ({ ...f, branche: e.target.value }))}
              className="w-full h-10 px-3 rounded-md bg-[#f5f5f5] border border-black/10 text-[#111111] focus:outline-none focus:border-[#111111] text-sm">
              <option value="">Bitte auswählen...</option>
              {BRANCHEN.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            {field("telefon", "Telefonnummer", "+49 89 123456", "tel")}
          </div>
        </div>

        {serverError && (
          <div className={`p-4 rounded-lg border text-sm ${isDuplicate ? "bg-amber-500/10 border-amber-500/30 text-amber-300" : "bg-red-500/10 border-red-500/30 text-red-400"}`}>
            <div className="flex items-start gap-2">
              {isDuplicate ? <Phone className="w-4 h-4 mt-0.5 shrink-0" /> : <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />}
              <div>
                <p>{serverError}</p>
                {isDuplicate && <p className="mt-1 text-xs opacity-70">Kontakt: <span className="font-body">info@vke-solutions.de</span></p>}
              </div>
            </div>
          </div>
        )}

        <Button type="submit" disabled={loading || isDuplicate}
          className="w-full h-12 bg-[#111111] hover:bg-[#111111] text-white font-bold text-sm tracking-wider uppercase font-display disabled:opacity-50">
          {loading
            ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Wird geprüft...</>
            : <><Zap className="w-4 h-4 mr-2" />Analyse starten</>
          }
        </Button>
      </form>
    </div>
  );
}
