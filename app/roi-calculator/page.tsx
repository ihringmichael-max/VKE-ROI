"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { ChevronRight } from "lucide-react";
import { TeaserSection } from "@/components/roi/TeaserSection";
import { WizardShell }   from "@/components/roi/WizardShell";
import type { LeadData }  from "@/components/roi/types";

function decodeSharedState(param: string | null) {
  if (!param) return null;
  try {
    return JSON.parse(decodeURIComponent(atob(param)));
  } catch {
    return null;
  }
}

export default function RoiCalculatorPage() {
  // Shared-State aus URL lesen (einmalig beim Mount)
  const [sharedState] = useState(() =>
    typeof window !== "undefined"
      ? decodeSharedState(new URLSearchParams(window.location.search).get("state"))
      : null
  );
  const [phase, setPhase] = useState<"teaser" | "wizard">(sharedState ? "wizard" : "teaser");
  const [lead, setLead] = useState<LeadData | null>(
    sharedState
      ? {
          name: "Geteilte Analyse",
          email: "",
          firma: "ROI-Ergebnis",
          branche: "Produzierendes Gewerbe",
          telefon: "",
        }
      : null
  );
  const [teaserInvestition, setTeaserInvestition] = useState<number>(150000);

  function handleLeadSuccess(leadData: LeadData, investition: number) {
    setLead(leadData);
    setTeaserInvestition(investition);
    setPhase("wizard");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="min-h-screen bg-white text-[#111111]">
      {/* Top Banner */}
      <div className="bg-[#111111] text-white text-center py-2 px-4 text-xs font-medium tracking-wide font-body">
        KOSTENLOS · Einmalig pro Unternehmen · Keine Verpflichtung
      </div>

      {/* Header */}
      <header className="h-[72px] border-b border-black/10 bg-white sticky top-0 z-50">
        <div className="vke-container h-full flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Image
              src="/vke-logo-transparent.png"
              alt="VKE Solutions"
              width={202}
              height={32}
              priority
              className="h-8 w-auto object-contain"
            />
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm text-[#555555] font-body font-medium tracking-wide">
            <a href="#" className="hover:text-[#d72c29] transition-colors">Lösungen</a>
            <a href="#" className="hover:text-[#d72c29] transition-colors">Referenzen</a>
            <a href="#" className="flex items-center gap-1 text-[#111111] hover:text-[#d72c29] transition-colors font-semibold">
              Kontakt <ChevronRight className="w-3 h-3" />
            </a>
          </nav>
          {phase === "wizard" && lead && (
            <div className="flex items-center gap-2 text-xs text-[#555555]">
              <div className="w-7 h-7 rounded-full bg-[#111111] flex items-center justify-center">
                <span className="text-white text-[10px] font-bold">{lead.name[0]?.toUpperCase()}</span>
              </div>
              <span className="hidden sm:block">{lead.firma}</span>
            </div>
          )}
        </div>
      </header>

      {/* Content */}
      <AnimatePresence mode="wait">
        {phase === "teaser" && (
          <motion.div key="teaser"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}>
            <TeaserSection onLeadSuccess={handleLeadSuccess} />
          </motion.div>
        )}

        {phase === "wizard" && lead && (
          <motion.div key="wizard"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}>
            {/* Wizard Intro */}
            <div className="bg-[#f5f5f5] border-b border-black/10 py-5">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-display font-bold text-[#111111] tracking-tight">
                    ROI-Analyse Roboterzelle
                  </h1>
                  <p className="text-sm text-[#555555]">
                    Willkommen, <span className="text-[#111111] font-medium">{lead.name}</span> ·{" "}
                    Füllen Sie alle 3 Schritte aus für Ihr persönliches Ergebnis
                  </p>
                </div>
              </div>
            </div>
            <WizardShell lead={lead} initialInvestition={teaserInvestition} sharedState={sharedState} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="border-t border-black/10 py-8 text-center mt-10 bg-white">
        <p className="text-xs text-[#999999] font-body">
          VKE GmbH & Co. KG · ROI-Angaben sind Schätzwerte auf Basis Ihrer Eingaben.
          Individuelle Ergebnisse können abweichen. · DSGVO-konform
        </p>
      </footer>
    </div>
  );
}
