@AGENTS.md

# VKE ROI-Kalkulator — Projektkontext für Claude

## Was dieses Projekt ist
B2B Lead-Generation-Tool für VKE Solutions. Berechnet den ROI einer individuellen Roboterautomatisierungszelle für produzierende Betriebe. Zielgruppen: GF/Inhaber kleiner Betriebe + Produktionsleiter größerer Betriebe.

## Aktueller Stand (2026-05-03)
- **Vollständig implementiert und lauffähig** unter `http://localhost:3003/roi-calculator`
- Neubau komplett — alter Prototyp vollständig ersetzt
- Build: ✓ fehlerfrei (`npm run build`)

## Vollständige Spezifikation
→ Siehe Memory: `project_vke_roi_kalkulator.md`

## User Flow
```
Teaser (3 Inputs → grobe Personalersparnis)
→ Lead-Formular (Name, Business-Email, Firma, Branche)
→ 4-Schritt Wizard (freigeschaltet)
   Schritt 1: Ist-Zustand (Schicht, Personal, Laufzeit, Leistungsgrad)
   Schritt 2: Werkstücke 1–5 (Volumen, Zykluszeit, Material, Ausschuss Ist/Soll)
   Schritt 3: Roboterzelle (CapEx 7 Positionen, OpEx %, Soll-Betrieb)
   Schritt 4: Ergebnis-Dashboard
→ PDF-Export (html2canvas + jsPDF)
```

## Dateistruktur
```
app/
  roi-calculator/page.tsx      ← Page-Orchestration (Teaser → Wizard)
  api/lead/route.ts            ← Lead-API mit Domain-Schutz + Whitelist

components/roi/
  types.ts                     ← Alle TypeScript-Interfaces
  formulas.ts                  ← Alle Berechnungen + Formatter
  InputComponents.tsx          ← SliderInput, NumberField, ToggleGroup, SectionHeader
  TeaserSection.tsx            ← Landingpage + LeadFormInline
  WizardShell.tsx              ← 4-Schritt Wizard + Step-Indicator + Navigation
  steps/
    Step1Betrieb.tsx           ← Schichtmodell, Bediener, Laufzeit, Leistungsgrad
    Step2Werkstuecke.tsx       ← 1–5 Werkstücke (ausklappbare Karten)
    Step3Roboterzelle.tsx      ← CapEx, OpEx-Slider, Soll-Zustand
  results/
    ResultsDashboard.tsx       ← Ampel, KPIs, Charts, Personal/Produktion-Blöcke, PDF
```

## Kritische Design-Entscheidungen
- **Leistungsgrad** ist der Performance-Faktor INNERHALB der OEE (nicht OEE selbst)
  - OEE = Verfügbarkeit × Leistungsgrad × Qualität
  - Default Ist: 65%, Default Soll: 85%
- **"Zusätzliche Maschinenzeit"** (nicht "freigeworfen") — es ist neue Kapazität
- Freigesetzte Kapazität primär in **Stunden ausgeben** (nicht Stück — zu produktspezifisch)
- Mehrproduktionserlöse bewusst **nicht berechnet** — Nutzer rechnet selbst mit den Stunden
- **Ampel-Schwellen:** ≤5 Jahre = Grün, 5–8 Jahre = Gelb, >8 Jahre oder negativ = Rot

## Formeln (Kurzübersicht)
```
OEE            = Verfügbarkeit × Leistungsgrad × Qualität
Personaleinspar.= (LaborStd_Ist - LaborStd_Soll) × Lohnkosten
Qualitätseinsp. = Σ (ΔAusschuss% × Volumen × Materialkosten) je Werkstück
Netto-Vorteil  = Gesamteinsparung - OpEx (% des CapEx)
Amortisation   = CapEx / Netto-Vorteil × 12 Monate
Kapitalwert    = -CapEx + (Netto-Vorteil × Jahr n)
```

## Domain-Regeln
- `@vke-solutions.de` → **immer erlaubt** (Whitelist)
- Freemail (gmail, gmx, web.de etc.) → **gesperrt**
- Gleiche Geschäftsdomain → nur **1× pro Domain** (in-memory, für Produktion DB ersetzen)

## Tech-Stack & Stolperfallen
- Next.js 16 (App Router) · TypeScript · Tailwind CSS
- Shadcn/UI basiert auf `@base-ui/react` — Slider `onValueChange` gibt `number | readonly number[]` zurück
  → Fix: `onValueChange={(v) => onChange(Array.isArray(v) ? v[0] : v as number)}`
- Recharts (alle Charts "use client") · Framer Motion · jsPDF + html2canvas
- Fonts: Barlow Condensed (`--font-barlow`), DM Mono (`--font-dm-mono`), Outfit (`--font-outfit`)
- PDF: dynamic import von jspdf + html2canvas (SSR-sicher), dark theme wird mitgerendert
- Design: `#030d1a` BG · `#071828` Cards · `#0fd47e` Emerald-Akzent · `#0e3052` Borders
