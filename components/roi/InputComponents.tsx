"use client";

import { useState, useEffect } from "react";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";

// ─── Slider + Zahleneingabe ───────────────────────────────────────────────────

interface SliderInputProps {
  label:   string;
  icon?:   React.ReactNode;
  value:   number;
  min:     number;
  max:     number;
  step:    number;
  unit?:   string;
  hint?:   string;
  format?: (n: number) => string;
  onChange:(v: number) => void;
}

export function SliderInput({
  label, icon, value, min, max, step, unit, hint, format, onChange,
}: SliderInputProps) {
  const [raw,     setRaw]     = useState(String(value));
  const [focused, setFocused] = useState(false);

  useEffect(() => { if (!focused) setRaw(String(value)); }, [value, focused]);

  const displayVal = format ? format(value) : unit ? `${value} ${unit}` : String(value);

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {icon && <span className="text-[#d72c29] shrink-0">{icon}</span>}
          <Label className="text-sm font-medium text-[#111111] font-body leading-tight">{label}</Label>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <input
            type="text"
            value={focused ? raw : displayVal}
            onChange={(e) => {
              const cleaned = e.target.value.replace(/[^0-9.,]/g, "").replace(",", ".");
              setRaw(e.target.value);
              const n = parseFloat(cleaned);
              if (!isNaN(n) && n >= min && n <= max) onChange(n);
            }}
            onFocus={() => { setFocused(true); setRaw(String(value)); }}
            onBlur={() => setFocused(false)}
            className="w-28 h-8 px-2 text-right text-sm font-body bg-white border border-black/15 rounded-md text-[#111111] focus:outline-none focus:border-[#111111] focus:ring-2 focus:ring-black/10 transition-colors"
          />
        </div>
      </div>
      <Slider
        value={[value]} min={min} max={max} step={step}
        onValueChange={(v) => onChange(Array.isArray(v) ? v[0] : (v as number))}
        className="[&_[data-slot=slider-thumb]]:bg-[#111111] [&_[data-slot=slider-thumb]]:border-[#111111] [&_[data-slot=slider-range]]:bg-[#111111]"
      />
      <div className="flex justify-between text-[11px] text-[#999999]">
        <span>{format ? format(min) : min}</span>
        {hint && <span className="italic">{hint}</span>}
        <span>{format ? format(max) : max}</span>
      </div>
    </div>
  );
}

// ─── Einfaches Zahlenfeld ─────────────────────────────────────────────────────

interface NumberFieldProps {
  label:    string;
  icon?:    React.ReactNode;
  value:    number;
  min?:     number;
  max?:     number;
  step?:    number;
  unit?:    string;
  placeholder?: string;
  onChange: (v: number) => void;
}

export function NumberField({
  label, icon, value, min = 0, max = 99999999, step = 1, unit, placeholder, onChange,
}: NumberFieldProps) {
  const [raw,     setRaw]     = useState(String(value));
  const [focused, setFocused] = useState(false);

  useEffect(() => { if (!focused) setRaw(value === 0 ? "" : String(value)); }, [value, focused]);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2">
        {icon && <span className="text-[#d72c29]">{icon}</span>}
        <Label className="text-sm font-medium text-[#111111] font-body">{label}</Label>
      </div>
      <div className="flex items-center gap-2">
        <input
          type="number" min={min} max={max} step={step}
          value={focused ? raw : (value === 0 ? "" : value)}
          placeholder={placeholder ?? "0"}
          onChange={(e) => {
            setRaw(e.target.value);
            const n = parseFloat(e.target.value);
            if (!isNaN(n) && n >= min && n <= max) onChange(n);
            else if (e.target.value === "") onChange(0);
          }}
          onFocus={() => { setFocused(true); setRaw(value === 0 ? "" : String(value)); }}
          onBlur={() => setFocused(false)}
          className="flex-1 h-10 px-3 text-right text-sm font-body bg-white border border-black/15 rounded-md text-[#111111] focus:outline-none focus:border-[#111111] focus:ring-2 focus:ring-black/10 transition-colors [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
        />
        {unit && <span className="text-xs text-[#555555] w-12 shrink-0">{unit}</span>}
      </div>
    </div>
  );
}

// ─── Toggle-Gruppe (z.B. 1 / 2 / 3 Schichten oder % / h) ─────────────────────

interface ToggleGroupProps<T extends string | number> {
  label?:   string;
  options:  { value: T; label: string }[];
  value:    T;
  onChange: (v: T) => void;
}

export function ToggleGroup<T extends string | number>({
  label, options, value, onChange,
}: ToggleGroupProps<T>) {
  return (
    <div className="space-y-1.5">
      {label && <Label className="text-sm font-medium text-[#111111] font-body">{label}</Label>}
      <div className="flex rounded-lg overflow-hidden border border-black/15 w-fit bg-white">
        {options.map((opt) => (
          <button
            key={String(opt.value)}
            onClick={() => onChange(opt.value)}
            className={`px-4 py-1.5 text-sm font-mono-dm transition-colors ${
              value === opt.value
                ? "bg-[#111111] text-white font-bold"
                : "bg-white text-[#555555] hover:text-[#d72c29] hover:bg-[#f5f5f5]"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Sektion-Header ───────────────────────────────────────────────────────────

export function SectionHeader({
  icon, title, sub,
}: { icon: React.ReactNode; title: string; sub?: string }) {
  return (
    <div className="flex items-center gap-3 pb-3 border-b border-black/10">
      <div className="w-8 h-8 rounded-lg bg-[#f5f5f5] border border-black/10 text-[#d72c29] flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div>
        <h3 className="text-base font-display font-bold text-[#111111] tracking-tight">{title}</h3>
        {sub && <p className="text-xs text-[#555555]">{sub}</p>}
      </div>
    </div>
  );
}

// ─── Kennzahl-Box (kleine Info-Karte) ────────────────────────────────────────

export function MetricBox({
  label, value, sub, color = "black",
}: { label: string; value: string; sub?: string; color?: "black"|"red"|"muted" }) {
  const colors = {
    black: "text-[#111111] border-black/10 bg-[#f5f5f5]",
    red:   "text-[#d72c29] border-[#d72c29]/25 bg-red-50",
    muted: "text-[#555555] border-black/10 bg-[#f5f5f5]",
  };
  return (
    <div className={`border rounded-lg p-3 ${colors[color]}`}>
      <p className="text-[10px] text-[#555555] uppercase tracking-wider mb-1">{label}</p>
      <p className={`text-lg font-display font-bold ${colors[color].split(" ")[0]}`}>{value}</p>
      {sub && <p className="text-[10px] text-[#999999] mt-0.5">{sub}</p>}
    </div>
  );
}
