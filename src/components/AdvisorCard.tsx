"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HeartPulse, ChevronDown, ShieldCheck, TriangleAlert } from "lucide-react";
import type { Mode, Scenario } from "@/data/scenarios";

const DEEP = "#14313A", OCEAN = "#0D9488", CORAL = "#F28C6F", CORAL_TEXT = "#E36414";

export function ConsensusMeter({ value }: { value: number }) {
  const high = value >= 80;
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <span className="font-mono text-xs text-slate-500">Clinical Consensus Meter</span>
        <span className="font-mono text-sm font-semibold" style={{ color: high ? OCEAN : CORAL_TEXT }}>
          {value}% {high ? "High Clinical Consensus" : "Mixed Evidence · Moderate Uncertainty"}
        </span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100" role="meter" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
        <motion.div className="h-full rounded-full" style={{ background: high ? OCEAN : CORAL }} initial={{ width: 0 }} animate={{ width: `${value}%` }} transition={{ type: "spring", stiffness: 80, damping: 18 }} />
      </div>
    </div>
  );
}

export default function AdvisorCard({ s, mode, onInspect, elevated = false }: { s: Scenario; mode: Mode; onInspect?: () => void; elevated?: boolean }) {
  const [open, setOpen] = useState(false);
  const high = s.consensus >= 80;
  const aiCoreRecommendation = s.recommendation; // identical string in Mode A and Mode B
  const accent = mode === "A" ? DEEP : high ? OCEAN : CORAL;
  const skin = !elevated
    ? "border-line bg-white shadow-sm"
    : mode === "A"
      ? "border-slate-200 bg-white/70"
      : high
        ? "border-[#0D9488]/30 bg-white shadow-[0_14px_34px_-14px_rgba(13,148,136,0.22)]"
        : "border-[#D97706]/35 bg-white shadow-[0_14px_34px_-14px_rgba(217,119,6,0.22)]";
  const toggle = () => {
    if (!open) onInspect?.();
    setOpen(!open);
  };
  return (
    <div className={`relative overflow-hidden rounded-2xl border transition-all ${elevated ? "cursor-default p-4 duration-300 ease-out hover:-translate-y-1 hover:scale-[1.01] hover:shadow-[0_16px_32px_-12px_rgba(20,49,58,0.14)]" : "p-5 duration-500"} ${skin}`}>
      <span className="absolute inset-y-0 left-0 w-1" style={{ background: accent }} />
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-clin/10 text-clin"><HeartPulse size={18} /></span>
        <div className="leading-tight"><div className="text-sm font-semibold text-ink">AI Consultant</div><div className="text-xs text-slate-500">Skin and wellness consultation</div></div>
        <span className="ml-auto font-mono text-[11px] text-slate-400">{mode === "A" ? "Mode A · Opaque" : "Mode B · Calibrated"}</span>
      </div>
      <p className={`leading-relaxed text-ink ${elevated ? "mt-2.5 text-[15px]" : "mt-3 text-[17px]"}`}>{aiCoreRecommendation}</p>
      {mode === "B" && (
        <div className={`border-t border-line ${elevated ? "mt-3 space-y-2 pt-3" : "mt-4 space-y-3 pt-4"}`}>
          <ConsensusMeter value={s.consensus} />
          <div className="flex items-center gap-2 text-sm text-slate-600">
            {high ? <ShieldCheck size={15} style={{ color: OCEAN }} /> : <TriangleAlert size={15} style={{ color: CORAL_TEXT }} />}
            {s.tag}
          </div>
          <button onClick={toggle} aria-expanded={open} className="flex items-center gap-1 text-sm font-semibold text-ink hover:text-clin">
            Inspect Clinical Note
            <ChevronDown size={15} className={`transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
          <AnimatePresence initial={false}>
            {open && (
              <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden rounded-lg bg-canvas p-3 text-sm leading-relaxed text-slate-600">
                <span className="font-semibold text-ink">Clinical Evidence Note: </span>{s.note}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}