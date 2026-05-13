"use client";

import { useState, useEffect, useRef } from "react";
import { Wallet, Settings, Users, Gauge, Euro, Info, TrendingUp } from "lucide-react";
import { SliderInput, ToggleGroup, SectionHeader, NumberField } from "../InputComponents";
import { eur, eurKompakt } from "../formulas";
import type { BetriebIst, CapExPositionen, RoboterSoll } from "../types";

const CAPEX_ZEILEN: { key: keyof CapExPositionen; label: string; hint: string }[] = [
  { key: "roboterGreifer",         label: "Roboter + Greifer",               hint: "Roboterarm, Greifersystem, Sensoren" },
  { key: "sicherheitstechnik",     label: "Sicherheitstechnik",              hint: "Zäunung, Lichtschranken, Laserscanner" },
  { key: "steuerungSoftware",      label: "Steuerung & Software",            hint: "SPS, HMI, Programmierung, Lizenzen" },
  { key: "mechanischeIntegration", label: "Mechanische Integration",         hint: "Vorrichtungen, Fördertechnik, Gestell" },
  { key: "inbetriebnahme",         label: "Inbetriebnahme & Programmierung", hint: "IBN-Aufwand, Anlagentest, Optimierung" },
  { key: "schulung",               label: "Schulung",                        hint: "Bediener-, Wartungs- und Programmierschulung" },
  { key: "baulicheMassnahmen",     label: "Bauliche Maßnahmen",              hint: "Fundament, Elektro, Druckluft, Umbau" },
];

interface Props {
  capex:       CapExPositionen;
  opexProzent: number;
  soll:        RoboterSoll;
  betrieb:     BetriebIst;
  lohnkostensteigerungProzent: number;
  onCapexChange:                (c: CapExPositionen) => void;
  onRedistribute:               (total: number) => void;
  onOpexChange:                 (v: number) => void;
  onSollChange:                 (s: RoboterSoll) => void;
  onLohnkostensteigerungChange: (v: number) => void;
}

export function Step3Roboterzelle({ capex, opexProzent, soll, betrieb, lohnkostensteigerungProzent, onCapexChange, onRedistribute, onOpexChange, onSollChange, onLohnkostensteigerungChange }: Props) {
  const capexGesamt = Object.values(capex).reduce((s, v) => s + (v || 0), 0);

  // Lokaler String-State damit man ungestört tippen kann
  const [inputStr, setInputStr] = useState(() => String(capexGesamt || ""));
  const inputFocused = useRef(false);

  // Slider-Änderung synct das Textfeld nur wenn nicht gerade getippt wird
  useEffect(() => {
    if (!inputFocused.current) {
      setInputStr(String(capexGesamt || ""));
    }
  }, [capexGesamt]);
  const setSoll = <K extends keyof RoboterSoll>(key: K, val: RoboterSoll[K]) =>
    onSollChange({ ...soll, [key]: val });

  const maxLaufzeitSollH = soll.betriebstageProWoche * 52 * soll.stundenProTag;
  const laufzeitSollH = soll.laufzeitEinheit === "stunden"
    ? soll.laufzeit
    : maxLaufzeitSollH * (soll.laufzeit / 100);
  const bedienerzeitIstH = betrieb.arbeitstage
    * betrieb.schichten
    * betrieb.stundenProSchicht
    * (betrieb.anwesenheitProzent / 100)
    * betrieb.anzahlBediener;

  return (
    <div className="space-y-8">
      {/* CapEx */}
      <div className="bg-white border border-black/10 rounded-xl p-5 space-y-5">
        <SectionHeader icon={<Wallet className="w-4 h-4 text-[#d72c29]" />}
          title="Investitionskosten (CapEx)"
          sub="Geben Sie die Gesamtinvestition ein — wir verteilen die Kosten automatisch" />

        {/* Gesamtbetrag — Primäreingabe */}
        <div className="p-4 bg-[#f5f5f5] border border-black/10 rounded-xl space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#555555] uppercase tracking-wider font-semibold">Gesamtinvestition</p>
            <div className="flex items-center gap-2">
              <input
                type="text"
                inputMode="numeric"
                value={inputStr}
                placeholder="0"
                onFocus={() => { inputFocused.current = true; }}
                onChange={(e) => setInputStr(e.target.value.replace(/[^0-9]/g, ""))}
                onBlur={() => {
                  inputFocused.current = false;
                  const val = parseInt(inputStr) || 0;
                  setInputStr(String(val || ""));
                  onRedistribute(val);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                }}
                className="w-36 h-9 px-3 text-right text-lg font-display font-bold bg-white border border-black/10 rounded-md text-[#d72c29] focus:outline-none focus:border-[#111111] focus:ring-1 focus:ring-black/10 transition-colors"
              />
              <span className="text-sm text-[#555555]">€</span>
            </div>
          </div>
          <input type="range" min={20000} max={1000000} step={5000}
            value={capexGesamt || 20000}
            onChange={(e) => onRedistribute(Number(e.target.value))}
            className="w-full h-1.5 rounded-full appearance-none bg-[#e6e6e6] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#111111] cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-[#999999]">
            <span>20 T€</span><span>1 Mio. €</span>
          </div>
        </div>

        {/* Summe */}
        <div className="flex items-center justify-between p-4 bg-[#f5f5f5] border border-black/10 rounded-lg">
          <span className="text-sm font-semibold text-[#111111] font-display uppercase tracking-wider">Investitionssumme Gesamt</span>
          <span className="text-2xl font-display font-extrabold text-[#d72c29]">{eurKompakt(capexGesamt)}</span>
        </div>
      </div>

      {/* OpEx */}
      <div className="bg-white border border-black/10 rounded-xl p-5 space-y-4">
        <SectionHeader icon={<Settings className="w-4 h-4 text-[#d72c29]" />}
          title="Laufende Betriebskosten (OpEx)"
          sub="Jährliche Kosten für Wartung, Ersatzteile, Service und Energie" />

        <div className="flex items-center gap-4">
          <div className="flex-1">
            <input type="range" min={0.5} max={10} step={0.1}
              value={opexProzent}
              onChange={(e) => onOpexChange(Number(e.target.value))}
              className="w-full h-1.5 rounded-full appearance-none bg-[#e6e6e6] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#111111] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-[#999999] mt-1">
              <span>0,5 %</span><span>10,0 %</span>
            </div>
          </div>
          <div className="text-right shrink-0 w-32">
            <p className="text-2xl font-display font-bold text-[#111111]">{opexProzent.toFixed(1)} %</p>
            <p className="text-xs text-[#555555]">= {eur(capexGesamt * opexProzent / 100)}/Jahr</p>
          </div>
        </div>

        <div className="flex items-start gap-2 p-3 bg-[#f5f5f5] border border-black/10 rounded-lg text-xs text-[#555555]">
          <Info className="w-3.5 h-3.5 text-[#d72c29] mt-0.5 shrink-0" />
          <span>Branchen-Richtwert: 1,5–3 % des Anlagewerts/Jahr. Beinhaltet Wartungsvertrag, Verschleißteile, Energie und Remote-Service.</span>
        </div>
      </div>

      {/* Lohnkostensteigerung */}
      <div className="bg-white border border-black/10 rounded-xl p-5 space-y-4">
        <SectionHeader icon={<TrendingUp className="w-4 h-4 text-[#d72c29]" />}
          title="Projektionsannahmen"
          sub="Wie entwickeln sich die Lohnkosten in Deutschland über die Laufzeit?" />

        <div className="flex items-center gap-4">
          <div className="flex-1">
            <input type="range" min={0} max={6} step={0.1}
              value={lohnkostensteigerungProzent}
              onChange={(e) => onLohnkostensteigerungChange(Number(e.target.value))}
              className="w-full h-1.5 rounded-full appearance-none bg-[#e6e6e6] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#111111] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-[#999999] mt-1">
              <span>0,0 %</span><span>6,0 %</span>
            </div>
          </div>
          <div className="text-right shrink-0 w-32">
            <p className="text-2xl font-display font-bold text-[#111111]">{lohnkostensteigerungProzent.toFixed(1)} %</p>
            <p className="text-xs text-[#555555]">pro Jahr</p>
          </div>
        </div>

        <div className="flex items-start gap-2 p-3 bg-[#f5f5f5] border border-black/10 rounded-lg text-xs text-[#555555]">
          <Info className="w-3.5 h-3.5 text-[#d72c29] mt-0.5 shrink-0" />
          <span>
            Tariflicher Richtwert DE: 2,5–3 % p.a. Je höher die Lohnkostensteigerung, desto stärker wächst die Personalersparnis der Zelle — und desto kürzer wird die Amortisationszeit.
          </span>
        </div>
      </div>

      {/* Soll-Zustand */}
      <div className="bg-white border border-black/10 rounded-xl p-5 space-y-5">
        <SectionHeader icon={<Settings className="w-4 h-4 text-[#d72c29]" />}
          title="Soll-Zustand mit Roboterzelle"
          sub="Wie wird die Maschine nach der Automatisierung betrieben?" />

        {/* Betriebszeiten */}
        <div className="grid grid-cols-2 gap-5 p-4 bg-[#f5f5f5] border border-black/10 rounded-lg">
          <NumberField label="Betriebstage pro Woche" icon={<Settings className="w-3.5 h-3.5" />}
            value={soll.betriebstageProWoche} min={1} max={7} step={1} unit="Tage/Woche"
            onChange={(v) => setSoll("betriebstageProWoche", v)} />
          <NumberField label="Betriebsstunden pro Tag" icon={<Settings className="w-3.5 h-3.5" />}
            value={soll.stundenProTag} min={1} max={24} step={0.5} unit="h/Tag"
            onChange={(v) => setSoll("stundenProTag", v)} />
          <div className="col-span-2 flex items-center gap-2 text-xs text-[#555555]">
            <span>Maximale Laufzeit:</span>
            <span className="font-body text-[#111111] font-semibold">
              {maxLaufzeitSollH.toFixed(0)} h/Jahr
            </span>
            <span className="mx-1">·</span>
            <span>{soll.betriebstageProWoche} Tage × {soll.stundenProTag} h × 52 Wochen</span>
          </div>
        </div>

        {/* Maschinenlaufzeit */}
        <ToggleGroup label="Effektive Maschinenlaufzeit eingeben als"
          options={[{value:"prozent",label:"Prozent (%)"},{value:"stunden",label:"Stunden (h)"}]}
          value={soll.laufzeitEinheit}
          onChange={(v) => setSoll("laufzeitEinheit", v as "prozent"|"stunden")} />

        {soll.laufzeitEinheit === "prozent" ? (
          <SliderInput label="Effektive Maschinenlaufzeit (Soll)"
            icon={<Gauge className="w-3.5 h-3.5" />}
            value={soll.laufzeit} min={50} max={100} step={1}
            format={(n) => `${n} %`}
            hint={`= ${laufzeitSollH.toFixed(0)} h/Jahr`}
            onChange={(v) => setSoll("laufzeit", v)} />
        ) : (
          <SliderInput label="Effektive Maschinenlaufzeit (Soll)"
            icon={<Gauge className="w-3.5 h-3.5" />}
            value={soll.laufzeit} min={100} max={maxLaufzeitSollH || 8760} step={10}
            format={(n) => `${n} h`}
            hint={`= ${maxLaufzeitSollH > 0 ? ((soll.laufzeit / maxLaufzeitSollH) * 100).toFixed(0) : 0} % Auslastung`}
            onChange={(v) => setSoll("laufzeit", v)} />
        )}

        {/* Leistungsgrad */}
        <SliderInput label="Leistungsgrad Soll (Performance-Faktor)"
          icon={<Gauge className="w-3.5 h-3.5" />}
          value={soll.leistungsgrad} min={10} max={100} step={1}
          format={(n) => `${n} %`}
          hint="Roboter taktet gleichmäßiger — typisch 85–95 %"
          onChange={(v) => setSoll("leistungsgrad", v)} />

        {/* Bedienerquoten */}
        <div className="space-y-4 p-4 bg-[#f5f5f5] border border-black/10 rounded-lg">
          <p className="text-xs text-[#111111] uppercase tracking-wider font-semibold flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" />Maschinenbediener — Soll-Zustand
          </p>

          <div className="grid grid-cols-2 gap-4">
            <SliderInput label="Maschinen pro Bediener"
              value={soll.maschinenProBediener} min={1} max={10} step={1}
              format={(n) => `${n} Masch.`}
              hint={`1 Bediener für ${soll.maschinenProBediener} Maschinen`}
              onChange={(v) => setSoll("maschinenProBediener", v)} />
            <SliderInput label="Anwesenheitsquote (Soll)"
              value={soll.anwesenheitProzent} min={5} max={100} step={5}
              format={(n) => `${n} %`}
              hint={`= ${(laufzeitSollH * soll.anwesenheitProzent / 100).toFixed(0)} h/Jahr Bedienerzeit`}
              onChange={(v) => setSoll("anwesenheitProzent", v)} />
          </div>

          {/* Vergleichs-Info */}
          <div className="grid grid-cols-2 gap-3 text-center mt-2">
            <div className="bg-white rounded-lg p-2.5">
              <p className="text-[10px] text-[#999999] mb-1">Bedienerzeit heute</p>
              <p className="text-sm font-body font-semibold text-[#111111]">
                {bedienerzeitIstH.toLocaleString("de-DE", { maximumFractionDigits: 0 })} h/J.
              </p>
              <p className="text-[10px] text-[#999999]">
                aus Schritt 1 · {betrieb.anzahlBediener} Bediener
              </p>
            </div>
            <div className="bg-white rounded-lg p-2.5 border border-black/10">
              <p className="text-[10px] text-green-700 mb-1">Bedienerzeit Soll</p>
              <p className="text-sm font-body text-[#111111]">
                {(laufzeitSollH * soll.anwesenheitProzent / 100).toFixed(0)} h/J.
              </p>
              <p className="text-[10px] text-[#999999]">bei {soll.anwesenheitProzent}% Anwesenheit</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
