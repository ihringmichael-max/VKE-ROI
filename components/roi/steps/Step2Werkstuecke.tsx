"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, ChevronDown, ChevronUp, Package, Lock, Clock3, Euro } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NumberField, SectionHeader } from "../InputComponents";
import { eur } from "../formulas";
import type { Werkstueck } from "../types";

const MAX = 5;
const COLORS = [
  { dot: "bg-[#111111]", ring: "border-black/10", text: "text-[#d72c29]" },
  { dot: "bg-[#d72c29]", ring: "border-black/10", text: "text-[#111111]" },
  { dot: "bg-[#555555]", ring: "border-black/10", text: "text-[#111111]" },
  { dot: "bg-[#999999]", ring: "border-black/10", text: "text-[#111111]" },
  { dot: "bg-[#c9c9c9]", ring: "border-black/10", text: "text-[#111111]" },
];

function newWerkstueck(n: number): Werkstueck {
  return {
    id: `w${Date.now()}`, name: `Werkstück ${n}`,
    jahresvolumen: 20000, zykluszeit: 5, materialkosten: 25,
    ausschussIst: 4, ausschussSoll: 1.5,
  };
}

interface CardProps {
  w: Werkstueck; index: number; isFirst: boolean;
  onUpdate: (w: Werkstueck) => void;
  onRemove: () => void;
}

function WerkstueckCard({ w, index, isFirst, onUpdate, onRemove }: CardProps) {
  const [open, setOpen] = useState(true);
  const c = COLORS[index % COLORS.length];
  const einsparung = ((w.ausschussIst - w.ausschussSoll) / 100) * w.jahresvolumen * w.materialkosten;
  const set = <K extends keyof Werkstueck>(key: K, val: Werkstueck[K]) => onUpdate({ ...w, [key]: val });

  return (
    <motion.div layout
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8, scale: 0.97 }}
      transition={{ duration: 0.25 }}
      className={`bg-white border ${c.ring} rounded-xl overflow-hidden`}>

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-[#f5f5f5] transition-colors"
        onClick={() => setOpen((o) => !o)}>
        <div className="flex items-center gap-3">
          <span className={`w-2.5 h-2.5 rounded-full ${c.dot} shrink-0`} />
          <input type="text" value={w.name} maxLength={40}
            onChange={(e) => { e.stopPropagation(); set("name", e.target.value); }}
            onClick={(e) => e.stopPropagation()}
            className="bg-transparent border-none outline-none text-sm font-semibold text-[#111111] font-body w-44 focus:bg-[#f5f5f5] focus:px-1 focus:rounded transition-all"
          />
          {isFirst && (
            <span className="hidden sm:flex items-center gap-1 text-[10px] bg-[#f5f5f5] text-[#555555] border border-black/10 px-1.5 py-0.5 rounded font-body">
              <Lock className="w-2.5 h-2.5" />Standard
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className={`text-xs font-body font-semibold ${c.text} hidden sm:block`}>
            {einsparung > 0 ? `${eur(einsparung)}/J. Qualität` : "—"}
          </span>
          {!isFirst && (
            <button onClick={(e) => { e.stopPropagation(); onRemove(); }}
              className="text-[#999999] hover:text-red-400 transition-colors p-1">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
          {open ? <ChevronUp className="w-4 h-4 text-[#999999]" /> : <ChevronDown className="w-4 h-4 text-[#999999]" />}
        </div>
      </div>

      {/* Body */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }} className="overflow-hidden">
            <div className="px-4 pb-5 pt-2 space-y-5">
              <div className="h-px bg-black/10" />

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <NumberField label="Jahresvolumen" icon={<Package className="w-3.5 h-3.5" />}
                  value={w.jahresvolumen} min={100} max={5000000} step={500} unit="Stk/J."
                  onChange={(v) => set("jahresvolumen", v)} />
                <NumberField label="Zykluszeit" icon={<Clock3 className="w-3.5 h-3.5" />}
                  value={w.zykluszeit} min={0.1} max={480} step={0.5} unit="min"
                  onChange={(v) => set("zykluszeit", v)} />
                <NumberField label="Materialkosten" icon={<Euro className="w-3.5 h-3.5" />}
                  value={w.materialkosten} min={0.1} max={50000} step={1} unit="€/Stk."
                  onChange={(v) => set("materialkosten", v)} />
                <div /> {/* Spacer */}
              </div>

              {/* Ausschuss Ist / Soll */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-[#f5f5f5] border border-black/10 rounded-lg">
                <div className="space-y-1">
                  <p className="text-[10px] text-[#555555] uppercase tracking-wider mb-2">Ausschussrate Ist</p>
                  <div className="flex items-center gap-2">
                    <input type="range" min={0.1} max={30} step={0.1}
                      value={w.ausschussIst}
                      onChange={(e) => set("ausschussIst", Number(e.target.value))}
                      className="flex-1 h-1.5 rounded-full appearance-none bg-[#e6e6e6] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#555555] cursor-pointer"
                    />
                    <span className="font-body text-sm text-[#111111] w-12 text-right">{w.ausschussIst.toFixed(1)} %</span>
                  </div>
                  <p className="text-[10px] text-[#999999]">
                    = {Math.round(w.jahresvolumen * w.ausschussIst / 100).toLocaleString("de-DE")} Ausschussteile/J.
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] text-[#555555] uppercase tracking-wider mb-2">Ausschussrate Soll</p>
                  <div className="flex items-center gap-2">
                    <input type="range" min={0} max={Math.max(w.ausschussIst, 0.1)} step={0.1}
                      value={Math.min(w.ausschussSoll, w.ausschussIst)}
                      onChange={(e) => set("ausschussSoll", Number(e.target.value))}
                      className="flex-1 h-1.5 rounded-full appearance-none bg-[#e6e6e6] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#111111] cursor-pointer"
                    />
                    <span className="font-body text-sm text-[#d72c29] w-12 text-right">{Math.min(w.ausschussSoll, w.ausschussIst).toFixed(1)} %</span>
                  </div>
                  <p className="text-[10px] text-[#999999]">
                    Reduktion: <span className={einsparung > 0 ? "text-[#d72c29]" : "text-[#555555]"}>
                      {einsparung > 0 ? `${eur(einsparung)}/Jahr` : "kein Unterschied"}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

interface Props {
  data:     Werkstueck[];
  onChange: (d: Werkstueck[]) => void;
}

export function Step2Werkstuecke({ data, onChange }: Props) {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <SectionHeader icon={<Package className="w-4 h-4 text-[#d72c29]" />}
          title={`Werkstücke (${data.length}/${MAX})`}
          sub="Welche Teile werden auf der Roboterzelle gefertigt?" />
        <Button onClick={() => onChange([...data, newWerkstueck(data.length + 1)])}
          disabled={data.length >= MAX} size="sm" variant="outline"
          className="h-8 px-3 bg-[#111111] hover:bg-[#111111] text-white border border-[#111111] text-xs font-display tracking-wider disabled:opacity-30">
          <Plus className="w-3.5 h-3.5 mr-1.5" />Werkstück hinzufügen
        </Button>
      </div>

      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {data.map((w, i) => (
            <WerkstueckCard key={w.id} w={w} index={i} isFirst={i === 0}
              onUpdate={(updated) => { const n = [...data]; n[i] = updated; onChange(n); }}
              onRemove={() => onChange(data.filter((_, j) => j !== i))}
            />
          ))}
        </AnimatePresence>
      </div>

      {data.length < MAX && (
        <motion.button layout onClick={() => onChange([...data, newWerkstueck(data.length + 1)])}
          className="w-full h-11 border border-dashed border-black/20 rounded-xl text-[#555555] hover:text-[#111111] hover:border-[#111111] transition-colors flex items-center justify-center gap-2 text-sm group">
          <Plus className="w-4 h-4 group-hover:scale-110 transition-transform" />
          Weiteres Werkstück ({MAX - data.length} verbleibend)
        </motion.button>
      )}
    </div>
  );
}
