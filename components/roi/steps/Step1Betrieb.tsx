"use client";

import { Factory, Clock, Users, Euro, Gauge } from "lucide-react";
import { SliderInput, ToggleGroup, SectionHeader, NumberField } from "../InputComponents";
import type { BetriebIst } from "../types";
import { eur } from "../formulas";

interface Props {
  data:     BetriebIst;
  onChange: (d: BetriebIst) => void;
}

export function Step1Betrieb({ data, onChange }: Props) {
  const set = <K extends keyof BetriebIst>(key: K, val: BetriebIst[K]) =>
    onChange({ ...data, [key]: val });

  const maxLaufzeit = data.arbeitstage * data.schichten * data.stundenProSchicht;
  const laufzeitH = data.laufzeitEinheit === "stunden"
    ? data.laufzeit
    : maxLaufzeit * (data.laufzeit / 100);

  return (
    <div className="space-y-8">
      {/* Schichtmodell */}
      <div className="bg-white border border-black/10 rounded-xl p-5 space-y-5">
        <SectionHeader icon={<Clock className="w-4 h-4 text-[#d72c29]" />}
          title="Schichtmodell — Ist-Zustand"
          sub="Aktueller Betrieb ohne Automatisierung" />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="space-y-2">
            <ToggleGroup label="Schichten pro Tag"
              options={[{value:1,label:"1"},{value:2,label:"2"},{value:3,label:"3"}]}
              value={data.schichten}
              onChange={(v) => set("schichten", v as 1|2|3)} />
          </div>
          <NumberField label="Stunden pro Schicht" icon={<Clock className="w-3.5 h-3.5" />}
            value={data.stundenProSchicht} min={1} max={12} step={0.5} unit="h"
            onChange={(v) => set("stundenProSchicht", v)} />
          <NumberField label="Arbeitstage pro Jahr" icon={<Factory className="w-3.5 h-3.5" />}
            value={data.arbeitstage} min={100} max={365} step={1} unit="Tage"
            onChange={(v) => set("arbeitstage", v)} />
        </div>

        {/* Zusammenfassung */}
        <div className="flex items-center gap-2 p-3 bg-[#f5f5f5] border border-black/10 rounded-lg text-xs text-[#555555]">
          <span>Maximale Maschinenlaufzeit:</span>
          <span className="font-body text-[#111111] font-semibold">
            {maxLaufzeit.toLocaleString("de-DE")} h/Jahr
          </span>
          <span className="mx-1">·</span>
          <span>{data.schichten} × {data.stundenProSchicht} h × {data.arbeitstage} Tage</span>
        </div>
      </div>

      {/* Maschinenbediener */}
      <div className="bg-white border border-black/10 rounded-xl p-5 space-y-5">
        <SectionHeader icon={<Users className="w-4 h-4 text-[#d72c29]" />}
          title="Maschinenbediener"
          sub="1 Bediener pro Maschine — wie viel seiner Schichtzeit verbringt er an dieser Maschine?" />

        <SliderInput label="Anwesenheitsquote an dieser Maschine"
          icon={<Users className="w-3.5 h-3.5" />}
          value={data.anwesenheitProzent} min={5} max={100} step={5}
          format={(n) => `${n} %`}
          hint={`= ${(data.stundenProSchicht * data.schichten * data.anwesenheitProzent / 100).toFixed(1)} h/Tag direkt an der Maschine`}
          onChange={(v) => set("anwesenheitProzent", v)} />

        <SliderInput label="Bruttolohn inkl. Lohnnebenkosten"
          icon={<Euro className="w-3.5 h-3.5" />}
          value={data.lohnkosten} min={20} max={120} step={1}
          format={(n) => `${n} €/Std`}
          hint={`= ${eur(data.lohnkosten * data.stundenProSchicht * data.schichten * data.arbeitstage * data.anwesenheitProzent / 100)}/Jahr Personalkosten für diese Maschine`}
          onChange={(v) => set("lohnkosten", v)} />
      </div>

      {/* Maschinenlaufzeit & OEE */}
      <div className="bg-white border border-black/10 rounded-xl p-5 space-y-5">
        <SectionHeader icon={<Gauge className="w-4 h-4 text-[#d72c29]" />}
          title="Maschinenlaufzeit & Leistung"
          sub="Effektive Nutzung der verfügbaren Maschinenzeit" />

        {/* Einheit-Toggle */}
        <ToggleGroup label="Maschinenlaufzeit eingeben als"
          options={[{value:"prozent",label:"Prozent (%)"},{value:"stunden",label:"Stunden (h)"}]}
          value={data.laufzeitEinheit}
          onChange={(v) => set("laufzeitEinheit", v as "prozent"|"stunden")} />

        {data.laufzeitEinheit === "prozent" ? (
          <SliderInput label="Effektive Maschinenlaufzeit"
            icon={<Gauge className="w-3.5 h-3.5" />}
            value={data.laufzeit} min={10} max={100} step={1}
            format={(n) => `${n} %`}
            hint={`= ${laufzeitH.toFixed(0)} h/Jahr effektiv`}
            onChange={(v) => set("laufzeit", v)} />
        ) : (
          <SliderInput label="Effektive Maschinenlaufzeit"
            icon={<Gauge className="w-3.5 h-3.5" />}
            value={data.laufzeit} min={100} max={maxLaufzeit || 8760} step={10}
            format={(n) => `${n} h`}
            hint={`= ${maxLaufzeit > 0 ? ((data.laufzeit / maxLaufzeit) * 100).toFixed(0) : 0} % Auslastung`}
            onChange={(v) => set("laufzeit", v)} />
        )}

        <SliderInput label="Leistungsgrad (Performance-Faktor)"
          icon={<Gauge className="w-3.5 h-3.5" />}
          value={data.leistungsgrad} min={10} max={100} step={1}
          format={(n) => `${n} %`}
          hint="Takt-Effizienz — wie gleichmäßig läuft die Maschine?"
          onChange={(v) => set("leistungsgrad", v)} />

        {/* OEE Vorschau */}
        <div className="grid grid-cols-3 gap-3 p-3 bg-[#f5f5f5] border border-black/10 rounded-lg">
          {[
            { label: "Verfügbarkeit", value: maxLaufzeit > 0 ? (laufzeitH / maxLaufzeit * 100).toFixed(0) : 0, unit: "%" },
            { label: "Leistungsgrad", value: data.leistungsgrad.toFixed(0), unit: "%" },
            { label: "OEE (ohne Qualität)", value: maxLaufzeit > 0 ? (laufzeitH / maxLaufzeit * data.leistungsgrad / 100 * 100).toFixed(1) : 0, unit: "%" },
          ].map(({ label, value, unit }) => (
            <div key={label} className="text-center">
              <p className="text-[10px] text-[#999999] uppercase tracking-wider mb-1">{label}</p>
              <p className="text-lg font-display font-bold text-[#111111]">{value} {unit}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
