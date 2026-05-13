// ─── Wizard Input Types ───────────────────────────────────────────────────────

export interface BetriebIst {
  arbeitstage:          number;        // 220
  schichten:            1 | 2 | 3;
  stundenProSchicht:    number;        // 8
  anzahlBediener:       number;        // 1
  maschinenProBediener: number;        // 1
  anwesenheitProzent:   number;        // 100 %
  lohnkosten:           number;        // €/Std brutto inkl. Nebenkosten
  laufzeitEinheit:      "prozent" | "stunden";
  laufzeit:             number;        // % oder Stunden je nach Einheit
  leistungsgrad:        number;        // % — Performance-Faktor in OEE, Default 65
}

export interface Werkstueck {
  id:            string;
  name:          string;
  jahresvolumen: number;  // Stück/Jahr
  zykluszeit:    number;  // Minuten
  materialkosten:number;  // €/Stück
  ausschussIst:  number;  // %
  ausschussSoll: number;  // %
}

export interface CapExPositionen {
  roboterGreifer:          number;
  sicherheitstechnik:      number;
  steuerungSoftware:       number;
  mechanischeIntegration:  number;
  inbetriebnahme:          number;
  schulung:                number;
  baulicheMassnahmen:      number;
}

export interface RoboterSoll {
  betriebstageProWoche: number;        // z.B. 5
  stundenProTag:        number;        // z.B. 16
  maschinenProBediener: number;        // z.B. 3
  anwesenheitProzent:   number;        // % — Bedienerquote Soll
  laufzeitEinheit:      "prozent" | "stunden";
  laufzeit:             number;
  leistungsgrad:        number;        // % — Default 85
}

export interface WizardData {
  betrieb:     BetriebIst;
  werkstuecke: Werkstueck[];
  capex:       CapExPositionen;
  opexProzent: number;               // % des CapEx/Jahr, z.B. 2.0
  roboterSoll: RoboterSoll;
  lohnkostensteigerungProzent: number; // % p.a., z.B. 2.5
}

export interface LeadData {
  name:     string;
  email:    string;
  firma:    string;
  branche:  string;
  telefon:  string;
}

// ─── Result Types ──────────────────────────────────────────────────────────────

export interface WerkstueckResult {
  id:                    string;
  name:                  string;
  ausschussIst:          number;
  ausschussSoll:         number;
  jahresvolumen:         number;
  zykluszeit:            number;
  materialkosten:        number;
  qualitaetseinsparung:  number;
  ausschussReduzierung:  number; // Stück/Jahr
  benoetigteMaschinenstunden: number;
}

export interface ProjektionJahr {
  jahr:        number; // 0 = Investitionsjahr
  einsparung:  number;
  opex:        number;
  nettoVorteil:number;
  kapitalwert: number; // kumuliert, beginnt bei −CapEx
  roiProzent:  number;
}

export interface ROIResult {
  // OEE
  oeeIst:            number;
  oeeSoll:           number;
  verfuegbarkeitIst: number;
  verfuegbarkeitSoll:number;
  leistungsgradIst:  number;
  leistungsgradSoll: number;
  qualitaetIst:      number;
  qualitaetSoll:     number;
  // Laufzeiten
  laufzeitIstH:           number;
  laufzeitSollH:          number;
  maxLaufzeitIstH:        number;
  maxLaufzeitSollH:       number;
  zusaetzlicheMaschinenzeit: number; // h/Jahr
  benoetigteMaschinenstunden: number;
  kapazitaetsreserveSollH:    number;
  kapazitaetsdeckungSollProzent: number;
  moeglicheZusatzteileBeiMix: number;
  gewichteteZykluszeitMin:   number;
  // Personal
  laborStundenIst:   number;
  laborStundenSoll:  number;
  laborKostenIst:    number;
  laborKostenSoll:   number;
  personaleinsparung:number;
  freigesetzteStunden:number;
  // Qualität
  werkstueckErgebnisse:       WerkstueckResult[];
  qualitaetseinsparungGesamt: number;
  // Investition
  capexGesamt:               number;
  opexJaehrlich:             number;
  gesamteinsparungJaehrlich: number;
  nettoJahresvorteil:        number;
  amortisationMonate:        number;
  // Projektion (Jahr 0 bis betrachtungsjahre)
  projektion: ProjektionJahr[];
  // Entscheidung
  ampel: "gruen" | "gelb" | "rot";
}

// ─── Teaser Types ─────────────────────────────────────────────────────────────

export interface TeaserInputs {
  schichten:     1 | 2 | 3;
  lohnkosten:    number;
  investition:   number;
}
