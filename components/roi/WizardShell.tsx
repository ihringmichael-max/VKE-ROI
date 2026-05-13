"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, ChevronLeft, CheckCircle2, Factory, Package, Settings, BarChart3, Link2, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Step1Betrieb }     from "./steps/Step1Betrieb";
import { Step2Werkstuecke } from "./steps/Step2Werkstuecke";
import { Step3Roboterzelle } from "./steps/Step3Roboterzelle";
import { ResultsDashboard } from "./results/ResultsDashboard";
import { berechneROI } from "./formulas";
import type { WizardData, BetriebIst, Werkstueck, CapExPositionen, RoboterSoll, LeadData } from "./types";

// ─── CapEx-Verteilung ─────────────────────────────────────────────────────────
// Typische Kostenstruktur einer Roboterzelle (Prozentwerte auf 1000er gerundet)

function verteileCapEx(gesamt: number): CapExPositionen {
  const r = (pct: number) => Math.round((gesamt * pct) / 1000) * 1000;
  return {
    roboterGreifer:         r(0.40),
    sicherheitstechnik:     r(0.10),
    steuerungSoftware:      r(0.15),
    mechanischeIntegration: r(0.15),
    inbetriebnahme:         r(0.12),
    schulung:               r(0.03),
    baulicheMassnahmen:     r(0.05),
  };
}

// ─── Default-Werte ────────────────────────────────────────────────────────────

const DEFAULT_BETRIEB: BetriebIst = {
  arbeitstage: 220, schichten: 1, stundenProSchicht: 8,
  anzahlBediener: 1, maschinenProBediener: 1,
  anwesenheitProzent: 100, lohnkosten: 35,
  laufzeitEinheit: "prozent", laufzeit: 75, leistungsgrad: 65,
};
const DEFAULT_WERKSTUECK: Werkstueck = {
  id: "w1", name: "Werkstück 1",
  jahresvolumen: 20000, zykluszeit: 5, materialkosten: 25,
  ausschussIst: 4, ausschussSoll: 1.5,
};
const DEFAULT_CAPEX: CapExPositionen = {
  roboterGreifer: 0, sicherheitstechnik: 0, steuerungSoftware: 0,
  mechanischeIntegration: 0, inbetriebnahme: 0, schulung: 0, baulicheMassnahmen: 0,
};
const DEFAULT_SOLL: RoboterSoll = {
  betriebstageProWoche: 5, stundenProTag: 16,
  maschinenProBediener: 3, anwesenheitProzent: 20,
  laufzeitEinheit: "prozent", laufzeit: 85, leistungsgrad: 85,
};

// ─── Step-Konfiguration ───────────────────────────────────────────────────────

const STEPS = [
  { id: 1, label: "Ist-Zustand",   icon: <Factory   className="w-4 h-4" /> },
  { id: 2, label: "Werkstücke",    icon: <Package   className="w-4 h-4" /> },
  { id: 3, label: "Roboterzelle",  icon: <Settings  className="w-4 h-4" /> },
  { id: 4, label: "Ergebnis",      icon: <BarChart3 className="w-4 h-4" /> },
];

interface SharedStateData {
  wizardData: WizardData;
  jahre: number;
}

interface Props {
  lead: LeadData;
  initialInvestition?: number;
  sharedState?: SharedStateData | null;
}

export function WizardShell({ lead, initialInvestition = 150000, sharedState }: Props) {
  const [step,  setStep]  = useState(sharedState ? 4 : 1);
  const [jahre, setJahre] = useState(sharedState?.jahre ?? 5);
  const [dir,   setDir]   = useState(1);
  const [copied, setCopied] = useState(false);

  const [betrieb,              setBetrieb]          = useState<BetriebIst>(sharedState?.wizardData.betrieb ?? DEFAULT_BETRIEB);
  const [werkstuecke,          setWerkstuecke]      = useState<Werkstueck[]>(sharedState?.wizardData.werkstuecke ?? [DEFAULT_WERKSTUECK]);
  const [capex,                setCapex]            = useState<CapExPositionen>(sharedState?.wizardData.capex ?? verteileCapEx(initialInvestition));
  const [opexProzent,          setOpexProzent]      = useState(sharedState?.wizardData.opexProzent ?? 2.0);
  const [roboterSoll,          setRoboterSoll]      = useState<RoboterSoll>(sharedState?.wizardData.roboterSoll ?? DEFAULT_SOLL);
  const [lohnkostensteigerung, setLohnkostensteigerung] = useState(sharedState?.wizardData.lohnkostensteigerungProzent ?? 2.5);

  const wizardData: WizardData = {
    betrieb, werkstuecke, capex, opexProzent, roboterSoll,
    lohnkostensteigerungProzent: lohnkostensteigerung,
  };
  const result = useMemo(
    () => berechneROI(wizardData, jahre),
    [betrieb, werkstuecke, capex, opexProzent, roboterSoll, lohnkostensteigerung, jahre] // eslint-disable-line
  );

  function go(next: number) {
    setDir(next > step ? 1 : -1);
    setStep(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleShare() {
    const payload: SharedStateData = { wizardData, jahre };
    const encoded = btoa(encodeURIComponent(JSON.stringify(payload)));
    const url = new URL(window.location.href);
    url.search = `?state=${encoded}`;
    navigator.clipboard.writeText(url.toString()).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Step Indicator */}
      <div className="flex items-center justify-between mb-10 relative">
        <div className="absolute top-5 left-0 right-0 h-px bg-black/10 z-0" />
        {STEPS.map((s) => {
          const done    = step > s.id;
          const active  = step === s.id;
          return (
            <button key={s.id} onClick={() => s.id < step && go(s.id)}
              disabled={s.id > step}
              className={`relative z-10 flex flex-col items-center gap-2 group ${s.id > step ? "cursor-not-allowed" : "cursor-pointer"}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                done   ? "bg-[#111111] border-[#111111] text-white" :
                active ? "bg-[#111111] border-[#111111] text-white shadow-[0_6px_16px_rgba(0,0,0,0.22)]" :
                         "bg-white border-black/10 text-[#999999]"
              }`}>
                {done ? <CheckCircle2 className="w-5 h-5" /> : s.icon}
              </div>
              <span className={`text-xs font-display font-semibold tracking-wide transition-colors hidden sm:block ${
                active ? "text-[#111111]" : done ? "text-[#111111]" : "text-[#999999]"
              }`}>{s.label}</span>
            </button>
          );
        })}
      </div>

      {/* Step Content */}
      <AnimatePresence mode="wait" custom={dir}>
        <motion.div key={step}
          custom={dir}
          initial={{ opacity: 0, x: dir * 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -dir * 30 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}>

          {step === 1 && <Step1Betrieb data={betrieb} onChange={setBetrieb} />}
          {step === 2 && <Step2Werkstuecke data={werkstuecke} onChange={setWerkstuecke} />}
          {step === 3 && (
            <Step3Roboterzelle
              capex={capex} opexProzent={opexProzent} soll={roboterSoll}
              betrieb={betrieb}
              lohnkostensteigerungProzent={lohnkostensteigerung}
              onCapexChange={setCapex}
              onRedistribute={(total) => setCapex(verteileCapEx(total))}
              onOpexChange={setOpexProzent} onSollChange={setRoboterSoll}
              onLohnkostensteigerungChange={setLohnkostensteigerung}
            />
          )}
          {step === 4 && (
            <ResultsDashboard
              result={result} data={wizardData} lead={lead}
              jahre={jahre} onJahreChange={setJahre}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      {step < 4 && (
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-black/10">
          <Button variant="outline" onClick={() => step > 1 && go(step - 1)} disabled={step === 1}
            className="h-10 px-5 vke-button-ghost font-body tracking-wider disabled:opacity-30">
            <ChevronLeft className="w-4 h-4 mr-1" />Zurück
          </Button>

          <div className="text-xs text-[#999999]">Schritt {step} von {STEPS.length}</div>

          <Button onClick={() => go(step + 1)}
            className="h-10 px-6 vke-button-primary font-bold font-body tracking-wider uppercase">
            {step === 3 ? "Ergebnis anzeigen" : "Weiter"}
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      )}

      {step === 4 && (
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-black/10">
          <Button variant="outline" onClick={() => go(3)}
            className="h-10 px-5 vke-button-ghost font-body tracking-wider">
            <ChevronLeft className="w-4 h-4 mr-1" />Eingaben anpassen
          </Button>

          <button onClick={handleShare}
            className={`flex items-center gap-2 h-10 px-5 rounded-lg border text-sm font-body tracking-wider transition-all duration-200 ${
              copied
                ? "bg-red-50 border-[#d72c29]/30 text-[#d72c29]"
                : "vke-button-primary"
            }`}>
            {copied
              ? <><CheckCircle2 className="w-4 h-4" />Link kopiert!</>
              : <><Link2 className="w-4 h-4" />Ergebnis teilen</>
            }
          </button>
        </div>
      )}
    </div>
  );
}
