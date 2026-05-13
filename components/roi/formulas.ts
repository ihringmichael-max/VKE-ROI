import type {
  WizardData, ROIResult, WerkstueckResult, ProjektionJahr, TeaserInputs,
} from "./types";

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function eur(n: number, decimals = 0): string {
  return new Intl.NumberFormat("de-DE", {
    style: "currency", currency: "EUR",
    maximumFractionDigits: decimals, minimumFractionDigits: decimals,
  }).format(n);
}

export function eurKompakt(n: number): string {
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toFixed(2).replace(".", ",")} Mio. €`;
  if (Math.abs(n) >= 1_000)     return `${(n / 1_000).toFixed(0)} T€`;
  return eur(n);
}

export function num(n: number): string {
  return new Intl.NumberFormat("de-DE").format(Math.round(n));
}

export function pct(n: number, dec = 1): string {
  const value = Number.isFinite(n) ? n : 0;
  return `${value.toFixed(dec).replace(".", ",")} %`;
}

// ─── Laufzeit ─────────────────────────────────────────────────────────────────

function laufzeitH(
  einheit: "prozent" | "stunden",
  wert: number,
  maxStunden: number,
): number {
  if (einheit === "stunden") return Math.min(wert, maxStunden);
  return maxStunden * (Math.min(wert, 100) / 100);
}

// ─── Hauptberechnung ──────────────────────────────────────────────────────────

export function berechneROI(data: WizardData, betrachtungsjahre: number): ROIResult {
  const { betrieb, werkstuecke, capex, opexProzent, roboterSoll, lohnkostensteigerungProzent } = data;

  // ── Laufzeiten ──────────────────────────────────────────────────────────────
  const maxLaufzeitIstH  = betrieb.arbeitstage * betrieb.schichten * betrieb.stundenProSchicht;
  const maxLaufzeitSollH = roboterSoll.betriebstageProWoche * 52 * roboterSoll.stundenProTag;

  const laufzeitIstH  = laufzeitH(betrieb.laufzeitEinheit,    betrieb.laufzeit,    maxLaufzeitIstH);
  const laufzeitSollH = laufzeitH(roboterSoll.laufzeitEinheit, roboterSoll.laufzeit, maxLaufzeitSollH);

  const zusaetzlicheMaschinenzeit = Math.max(0, laufzeitSollH - laufzeitIstH);
  const gesamtVolumen = werkstuecke.reduce((s, w) => s + w.jahresvolumen, 0);

  // ── Kapazitätsbedarf aus Werkstückmix ──────────────────────────────────────
  const benoetigteMaschinenstunden = werkstuecke.reduce(
    (s, w) => s + (w.jahresvolumen * w.zykluszeit) / 60,
    0
  );
  const gewichteteZykluszeitMin = gesamtVolumen > 0
    ? werkstuecke.reduce((s, w) => s + w.zykluszeit * w.jahresvolumen, 0) / gesamtVolumen
    : 0;
  const kapazitaetsreserveSollH = laufzeitSollH - benoetigteMaschinenstunden;
  const kapazitaetsdeckungSollProzent = benoetigteMaschinenstunden > 0
    ? (laufzeitSollH / benoetigteMaschinenstunden) * 100
    : 0;
  const moeglicheZusatzteileBeiMix = gewichteteZykluszeitMin > 0
    ? Math.max(0, kapazitaetsreserveSollH) * 60 / gewichteteZykluszeitMin
    : 0;

  // ── Gewichtete Ausschussraten ─────────────────────────────────────────────
  const gewAusschussIst  = gesamtVolumen > 0
    ? werkstuecke.reduce((s, w) => s + w.ausschussIst  * w.jahresvolumen, 0) / gesamtVolumen : 0;
  const gewAusschussSoll = gesamtVolumen > 0
    ? werkstuecke.reduce((s, w) => s + w.ausschussSoll * w.jahresvolumen, 0) / gesamtVolumen : 0;

  // ── OEE ──────────────────────────────────────────────────────────────────────
  // Verfügbarkeit = effektive Laufzeit / maximale Laufzeit
  const verfuegbarkeitIst  = maxLaufzeitIstH  > 0 ? (laufzeitIstH  / maxLaufzeitIstH)  * 100 : 0;
  const verfuegbarkeitSoll = maxLaufzeitSollH > 0 ? (laufzeitSollH / maxLaufzeitSollH) * 100 : 0;
  const qualitaetIst  = 100 - gewAusschussIst;
  const qualitaetSoll = 100 - gewAusschussSoll;

  const oeeIst  = (verfuegbarkeitIst  / 100) * (betrieb.leistungsgrad    / 100) * (qualitaetIst  / 100) * 100;
  const oeeSoll = (verfuegbarkeitSoll / 100) * (roboterSoll.leistungsgrad / 100) * (qualitaetSoll / 100) * 100;

  // ── Personalkosten ───────────────────────────────────────────────────────────
  // Für DIESE Zelle: Bediener-Stunden = Schichtzeit × Anwesenheitsrate
  const laborStundenIst = betrieb.arbeitstage
    * betrieb.schichten * betrieb.stundenProSchicht
    * (betrieb.anwesenheitProzent / 100)
    * betrieb.anzahlBediener;

  const laborStundenSoll = laufzeitSollH
    * (roboterSoll.anwesenheitProzent / 100)
    / Math.max(1, roboterSoll.maschinenProBediener);
  // Anwesenheitsquote beschreibt die Betreuungszeit im Soll-Betrieb.
  // Maschinen pro Bediener verteilt diese Zeit anteilig auf diese Zelle.

  const laborKostenIst  = laborStundenIst  * betrieb.lohnkosten;
  const laborKostenSoll = laborStundenSoll * betrieb.lohnkosten;
  const personaleinsparung  = laborKostenIst - laborKostenSoll;
  const freigesetzteStunden = Math.max(0, laborStundenIst - laborStundenSoll);

  // ── Qualitätseinsparung ──────────────────────────────────────────────────────
  const werkstueckErgebnisse: WerkstueckResult[] = werkstuecke.map((w) => {
    const qualitaetseinsparung =
      ((w.ausschussIst - w.ausschussSoll) / 100) * w.jahresvolumen * w.materialkosten;
    const ausschussReduzierung =
      ((w.ausschussIst - w.ausschussSoll) / 100) * w.jahresvolumen;
    const benoetigteMaschinenstunden = (w.jahresvolumen * w.zykluszeit) / 60;
    return { ...w, qualitaetseinsparung, ausschussReduzierung, benoetigteMaschinenstunden };
  });
  const qualitaetseinsparungGesamt = werkstueckErgebnisse.reduce(
    (s, w) => s + w.qualitaetseinsparung, 0
  );

  // ── Investition & Wirtschaftlichkeit ────────────────────────────────────────
  const capexGesamt = Object.values(capex).reduce((s, v) => s + (v || 0), 0);
  const opexJaehrlich = capexGesamt * (opexProzent / 100);
  const gesamteinsparungJaehrlich = personaleinsparung + qualitaetseinsparungGesamt;
  const nettoJahresvorteil = gesamteinsparungJaehrlich - opexJaehrlich; // Jahr-1-Baseline

  // ── Projektion mit Lohnkostensteigerung ──────────────────────────────────────
  // Personalersparnis wächst jährlich mit der Lohnkostensteigerung.
  // Qualitätseinsparung bleibt konstant (materialbasiert).
  const lohnRate = (lohnkostensteigerungProzent ?? 0) / 100;
  const MAX_AMORT_JAHRE = 15; // Intern bis 15 Jahre rechnen für Break-Even
  const fullProjektiom: ProjektionJahr[] = [
    { jahr: 0, einsparung: 0, opex: 0, nettoVorteil: 0, kapitalwert: -capexGesamt, roiProzent: -100 },
  ];
  for (let j = 1; j <= Math.max(betrachtungsjahre, MAX_AMORT_JAHRE); j++) {
    const lohnFaktor  = Math.pow(1 + lohnRate, j - 1);
    const einsparungJ = personaleinsparung * lohnFaktor + qualitaetseinsparungGesamt;
    const nettoVorteilJ = einsparungJ - opexJaehrlich;
    const kapitalwert   = fullProjektiom[j - 1].kapitalwert + nettoVorteilJ;
    const roiProzent    = capexGesamt > 0 ? (kapitalwert / capexGesamt) * 100 : 0;
    fullProjektiom.push({ jahr: j, einsparung: einsparungJ, opex: opexJaehrlich, nettoVorteil: nettoVorteilJ, kapitalwert, roiProzent });
  }

  // Break-Even aus Projektion (interpoliert)
  let amortisationMonate = Infinity;
  for (let j = 1; j < fullProjektiom.length; j++) {
    if (fullProjektiom[j].kapitalwert >= 0) {
      const prev = fullProjektiom[j - 1].kapitalwert;
      const curr = fullProjektiom[j].kapitalwert;
      amortisationMonate = (j - 1 + (-prev / (curr - prev))) * 12;
      break;
    }
  }

  const projektion = fullProjektiom.slice(0, betrachtungsjahre + 1);

  // ── Ampel ────────────────────────────────────────────────────────────────────
  const amortisationJahre = amortisationMonate / 12;
  const ampel: ROIResult["ampel"] =
    !isFinite(amortisationMonate) || amortisationJahre > 8 ? "rot" :
    amortisationJahre <= 5 ? "gruen" : "gelb";

  return {
    oeeIst, oeeSoll,
    verfuegbarkeitIst, verfuegbarkeitSoll,
    leistungsgradIst: betrieb.leistungsgrad, leistungsgradSoll: roboterSoll.leistungsgrad,
    qualitaetIst, qualitaetSoll,
    laufzeitIstH, laufzeitSollH, maxLaufzeitIstH, maxLaufzeitSollH,
    zusaetzlicheMaschinenzeit, benoetigteMaschinenstunden,
    kapazitaetsreserveSollH, kapazitaetsdeckungSollProzent,
    moeglicheZusatzteileBeiMix, gewichteteZykluszeitMin,
    laborStundenIst, laborStundenSoll, laborKostenIst, laborKostenSoll,
    personaleinsparung, freigesetzteStunden,
    werkstueckErgebnisse, qualitaetseinsparungGesamt,
    capexGesamt, opexJaehrlich, gesamteinsparungJaehrlich, nettoJahresvorteil,
    amortisationMonate, projektion, ampel,
  };
}

// ─── Teaser-Schätzung ─────────────────────────────────────────────────────────
// Konservativ: nur Personalanteil, 70 % Anwesenheitsannahme

export function berechneTeaserEinsparung(inputs: TeaserInputs): {
  einsparungJahr: number;
  amortisationMonate: number;
} {
  const { schichten, lohnkosten, investition } = inputs;
  const freigesetzteStunden = schichten * 8 * 220 * 0.70;
  const einsparungJahr      = freigesetzteStunden * lohnkosten;
  const amortisationMonate  = einsparungJahr > 0
    ? (investition / einsparungJahr) * 12 : Infinity;
  return { einsparungJahr, amortisationMonate };
}
