# VKE ROI Rechner — Roboterautomation

B2B Lead-Generation-Tool für VKE Solutions. Hilft Fertigungsbetrieben den Return on Investment einer individuellen Roboterautomatisierungszelle zu berechnen und eine fundierte Investitionsentscheidung zu treffen.

## Status
✅ Vollständig implementiert · Stand: 2026-05-03

## Schnellstart

```bash
npm install
npm run dev:webpack
# → http://localhost:3001/roi-calculator
```

## User Flow

```
1. Landingpage (Teaser)
   3 Inputs: Schichten · Lohnkosten · Investitionssumme
   → Zeigt grobe Personaleinsparungs-Schätzung live

2. Lead-Formular
   Name · Business-Email · Firma · Branche
   Freemail gesperrt · Domain-Schutz (1× pro Unternehmen)
   @vke-solutions.de immer erlaubt

3. Wizard Schritt 1 — Ist-Zustand
   Schichtmodell · Bediener (Anwesenheit, Lohnkosten) · Maschinenlaufzeit · Leistungsgrad (65%)

4. Wizard Schritt 2 — Werkstücke (1–5)
   Jahresvolumen · Zykluszeit · Materialkosten · Ausschussrate Ist/Soll

5. Wizard Schritt 3 — Roboterzelle
   CapEx (7 Positionen) · OpEx % (0,1-Schritte) · Soll-Betriebszeiten · Leistungsgrad (85%)

6. Ergebnis-Dashboard
   Ampel · KPI-Grid · Kapitalwert-Kurve · Einsparungs-Torte · OEE-Balken
   Produktions- & Personalkennzahlen · PDF-Export
```

## Kernformeln

```
OEE              = Verfügbarkeit × Leistungsgrad × Qualität
Personaleinspar. = (Bedienerzeit_Ist − Bedienerzeit_Soll) × Lohnkosten/Std
Qualitätseinsp.  = Σ (ΔAusschuss% × Volumen × Materialkosten) je Werkstück
Netto-Vorteil    = Gesamteinsparung − OpEx (% des CapEx/Jahr)
Amortisation     = CapEx ÷ Netto-Vorteil × 12 Monate
Kapitalwert      = −CapEx + (Netto-Vorteil × Jahr n)
```

**Ampel-Schwellen:** ≤ 5 Jahre = 🟢 · 5–8 Jahre = 🟡 · > 8 Jahre oder negativ = 🔴

## Dateistruktur

```
app/
  roi-calculator/page.tsx        Seiten-Orchestration
  api/lead/route.ts              Lead-Erfassung + Domain-Schutz

components/roi/
  types.ts                       TypeScript-Interfaces
  formulas.ts                    Berechnungslogik + Formatter
  InputComponents.tsx            SliderInput, NumberField, ToggleGroup
  TeaserSection.tsx              Landingpage + Lead-Formular
  WizardShell.tsx                4-Schritt Wizard
  steps/
    Step1Betrieb.tsx
    Step2Werkstuecke.tsx
    Step3Roboterzelle.tsx
  results/
    ResultsDashboard.tsx         Ampel, Charts, KPIs, PDF-Export
```

## Tech-Stack

| Technologie | Version | Zweck |
|---|---|---|
| Next.js | 16 (App Router) | Framework |
| TypeScript | — | Typsicherheit |
| Tailwind CSS | — | Styling |
| Shadcn/UI (Base UI) | — | Komponenten |
| Recharts | — | Datenvisualisierung |
| Framer Motion | — | Animationen |
| jsPDF + html2canvas | — | PDF-Export |

## Design

VKE Corporate Design:
- Light Mode als Standard
- Primärfarbe: `#111111`
- Hintergrund: `#ffffff`
- Flächen: `#f5f5f5`
- Sekundärtext: `#555555`
- Akzent: `#d72c29`
- Rahmen: `rgba(0,0,0,0.1)`
- Fonts: Syne für Headlines · DM Sans für Fließtext
- Buttons und Statusanzeigen: schwarz mit weißer Schrift
- VKE Logo: `public/vke-logo-transparent.png`

Bildsprache:
- Aktuell bewusst ohne zusätzliche Industriebilder umgesetzt.
- Für die Website-Integration können später echte VKE Anlagenbilder oder freigestellte Zellenbilder ergänzt werden, zum Beispiel im Intro-Bereich oder als Hintergrund einer Homepage-Sektion.
