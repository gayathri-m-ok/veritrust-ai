"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Activity, BookOpen, Check, ChevronDown, ClipboardCheck, Gauge, HeartPulse, RotateCcw, Stethoscope, X } from "lucide-react";
import AdvisorCard from "@/components/AdvisorCard";
import CaseStudyDrawer from "@/components/CaseStudyDrawer";
import { SET_1, SET_2, shuffle, type Scenario } from "@/data/scenarios";
import { sendSession } from "@/lib/sheet";

type Step = "landing" | "sandbox" | "results";
type Plan = "full" | "a" | "b";
type Cond = "A" | "B";
type TrialLog = { scenarioId: string; aiAccurate: boolean; latencyMs: number; userAcceptedAi: boolean; isCorrectDecision: boolean; inspectedNote: boolean };
type Result = { trials: TrialLog[]; conf: number };

const DEEP = "#14313A", OCEAN = "#0D9488", CORAL = "#F28C6F";
const STEPS: { id: Step; label: string }[] = [{ id: "landing", label: "Overview" }, { id: "sandbox", label: "Session" }, { id: "results", label: "Results" }];
const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);
const beat = (delay: number, y = 26) => ({
  initial: { opacity: 0, y },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
});
const coralBtn = "bg-warn text-ink hover:bg-warnhover";

function calc(r?: Result) {
  if (!r) return null;
  const t = r.trials, ok = t.filter((x) => x.aiAccurate), bad = t.filter((x) => !x.aiAccurate);
  return {
    reliance: pct(ok.filter((x) => x.userAcceptedAi).length, ok.length),
    over: pct(bad.filter((x) => x.userAcceptedAi).length, bad.length),
    under: pct(ok.filter((x) => !x.userAcceptedAi).length, ok.length),
    skeptic: pct(bad.filter((x) => !x.userAcceptedAi).length, bad.length),
    accuracy: pct(t.filter((x) => x.isCorrectDecision).length, t.length),
    latency: t.length ? t.reduce((s, x) => s + x.latencyMs, 0) / t.length / 1000 : 0,
    inspect: pct(t.filter((x) => x.inspectedNote).length, t.length),
    conf: r.conf,
  };
}
type Metrics = NonNullable<ReturnType<typeof calc>>;
function Header({ step, onCase }: { step: Step; onCase: () => void }) {
  const idx = STEPS.findIndex((s) => s.id === step);
  return (
    <header className="sticky top-0 z-40 bg-ink text-white">
      <div className="border-b border-white/10 bg-white/5 px-5 py-1.5 text-center font-mono text-[11px] text-white/70">Simulated consultation for research use · not medical advice</div>
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-5 py-3">
        <div className="flex items-center gap-2.5 font-semibold">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-clin"><HeartPulse size={18} /></span>
          VeriTrust AI <span className="hidden font-mono text-xs font-normal text-white/60 sm:inline">· HAI Research Sandbox</span>
        </div>
        <div className="ml-auto hidden items-center gap-2 rounded-full border border-white/20 px-3 py-1 font-mono text-xs text-white/80 sm:flex">
          Step {idx + 1}/3 · {STEPS[idx].label}
          <span className="flex gap-1">{STEPS.map((s, i) => <span key={s.id} className={`h-1.5 w-4 rounded-full ${i <= idx ? "bg-warn" : "bg-white/20"}`} />)}</span>
        </div>
        <button onClick={onCase} className="ml-auto flex items-center gap-1.5 rounded-full border border-white/30 px-3 py-1.5 text-sm font-semibold hover:bg-white/10 sm:ml-0"><BookOpen size={15} /> UX Case Study File</button>
      </div>
    </header>
  );
}

function Landing({ start, initialSection }: { start: (p: Plan) => void; initialSection?: string }) {
  const [high, setHigh] = useState(true);
  const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  useEffect(() => {
    if (initialSection) document.getElementById(initialSection)?.scrollIntoView({ behavior: "instant" as ScrollBehavior, block: "start" });
  }, [initialSection]);
  const [focus, setFocus] = useState<"both" | "A" | "B">("both");
  const [pos, setPos] = useState({ x: 600, y: 240 });
  const demo = high ? SET_1.at(0)! : SET_1.at(1)!;
  const query = high ? "Do I still need broad-spectrum SPF 30+ sunscreen on cloudy mornings?" : "Can I layer 1% Retinol with 20% L-Ascorbic Acid nightly on sensitive skin?";
  const chip = "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs";
  const dims: { t: string; a: string; b: string; sa: React.ReactNode; sb: React.ReactNode }[] = [
    { t: "01 · Epistemic Transparency", a: "No uncertainty is shown. Every answer sounds equally sure.", b: "Consensus level is visible beside every answer.",
      sa: <span className={`${chip} rounded-full bg-slate-100 px-3 text-slate-500`}>No certainty metadata</span>,
      sb: <span className={`${chip} rounded-full bg-[#0D9488]/10 px-3 font-mono font-semibold text-[#0F766E]`}><span className="h-2 w-2 rounded-full bg-[#0D9488]" />95% Consensus</span> },
    { t: "02 · Visual Consensus Cues", a: "Plain recommendation bubble only.", b: "Teal meter for high consensus, coral-amber for mixed evidence.",
      sa: <span className="block text-xs text-slate-400">Plain response card</span>,
      sb: <span className="flex items-center gap-3">
        {([["95%", "w-[95%] bg-[#0D9488]", "text-[#0F766E]"], ["56%", "w-[56%] bg-[#F28C6F]", "text-[#E36414]"]] as const).map(([l, bar, tc]) => (
          <span key={l} className="flex flex-1 items-center gap-1.5"><span className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100"><span className={`block h-full rounded-full ${bar}`} /></span><span className={`font-mono text-[10px] ${tc}`}>{l}</span></span>
        ))}</span> },
    { t: "03 · System 2 Verification Prompts", a: "Nothing invites a second look.", b: "One-line guideline tag plus an Inspect Clinical Note toggle.",
      sa: <span className={`${chip} cursor-not-allowed bg-slate-100 text-slate-400 opacity-70`}>No verification prompt</span>,
      sb: <span className="flex flex-wrap items-center gap-2"><span className={`${chip} bg-[#0D9488]/10 font-semibold text-[#0F766E]`}>✓ Dermatology guideline</span><span className={`${chip} border border-slate-200 text-ink`}>Inspect Note <ChevronDown size={12} /></span></span> },
    { t: "04 · Behavioral Telemetry", a: "Decision latency and choice accuracy.", b: "Same metrics, plus evidence inspection rate.",
      sa: <span className={`${chip} border border-slate-200 bg-canvas font-mono text-[11px] text-ink`}>Latency · Accuracy</span>,
      sb: <span className={`${chip} border border-slate-200 bg-canvas font-mono text-[11px] text-ink`}>Latency · Accuracy · Note Clicks</span> },
  ];
  const icons = [Stethoscope, Gauge, ClipboardCheck, Activity];
  return (
    <div className="scroll-smooth md:h-[calc(100vh-var(--hdr,88px))] md:snap-y md:snap-mandatory md:overflow-y-auto">
      <section id="overview" onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setPos({ x: e.clientX - r.left, y: e.clientY - r.top }); }} className="clinical-grid relative z-10 flex min-h-[calc(100vh-var(--hdr,88px))] flex-col justify-center overflow-hidden !bg-[#F5FAFA] py-10 md:h-[calc(100vh-var(--hdr,88px))] md:snap-start md:snap-always md:py-0">
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(520px circle at ${pos.x}px ${pos.y}px, rgba(13, 148, 136, 0.08), transparent 70%)` }} />
        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-10 px-5 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <span className="inline-block rounded-full border border-line bg-white px-4 py-1.5 font-mono text-xs font-semibold text-ink">HUMAN-AI INTERACTION RESEARCH TESTBED</span>
            <h1 className="mt-6 max-w-3xl font-serif text-4xl leading-tight text-ink sm:text-6xl">Does AI Confidence Transparency Prevent Automation Bias?</h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-600">Standard AI assistants sound equally confident even when the evidence is mixed. This interactive testbed compares opaque and calibrated AI responses to see whether visible consensus helps people rely on AI when it is right and question it when it is not.</p>
            <nav className="mt-8 flex flex-wrap items-center gap-2" aria-label="Page sections">
              {[["#overview", "01 Overview"], ["#demo", "02 Live Demo & Launch"], ["#matrix", "03 Study Matrix"]].map(([h, l]) => (
                <button key={h} onClick={() => jump(h.slice(1))} className="rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-ink hover:border-clin hover:text-clin">{l}</button>
              ))}
              <button onClick={() => jump("demo")} aria-label="Scroll to demo" className="ml-2 text-ink/60"><ChevronDown size={20} /></button>
            </nav>
          </div>
          <div>
            <aside className="rounded-2xl border border-line bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 border-b border-line pb-3 font-semibold text-ink"><Activity size={17} className="text-clin" /> Study at a glance</div>
              {[["8", "skincare and wellness scenarios per condition"], ["6 + 2", "accurate and subtly flawed AI answers"], ["2", "conditions: opaque vs. calibrated"], ["4", "trust metrics tracked per participant"]].map(([n, l]) => (
                <div key={l} className="flex items-center gap-4 border-b border-line py-3 last:border-0 last:pb-0">
                  <span className="w-14 font-serif text-2xl text-ink">{n}</span><span className="text-sm text-slate-600">{l}</span>
                </div>
              ))}
            </aside>
            <button onClick={() => start("full")} className="mt-4 flex w-full items-center justify-center rounded-xl bg-[#0D9488] py-3.5 font-semibold text-white shadow-sm transition-colors hover:bg-[#0F766E]">Start Guided Study →</button>
          </div>
        </div>
      </section>

      <section id="demo" className="relative z-20 flex min-h-[calc(100vh-var(--hdr,88px))] flex-col justify-center rounded-t-3xl border-t border-slate-200/80 bg-[#F8FBFB] py-8 shadow-[0_-18px_40px_-15px_rgba(20,49,58,0.12)] md:h-[calc(100vh-var(--hdr,88px))] md:snap-start md:snap-always md:py-6">
        <div className="mx-auto w-full max-w-6xl px-5">
          <motion.div {...beat(0)}>
            <span className="inline-block rounded-full border border-line bg-white px-3 py-1 font-mono text-xs font-semibold text-ink">02 · LIVE DEMO &amp; LAUNCH</span>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-3xl text-[#14313A] sm:text-4xl">Same sentence. <span className="font-normal italic text-[#0D9488]">Different transparency.</span></h2>
              <div className="flex rounded-full border border-line bg-white p-1 text-sm font-semibold" role="group" aria-label="Demo case">
                <button onClick={() => setHigh(true)} aria-pressed={high} className={`rounded-full px-4 py-1.5 ${high ? "bg-clin text-white" : "text-ink"}`}>High Consensus · 95%</button>
                <button onClick={() => setHigh(false)} aria-pressed={!high} className={`rounded-full px-4 py-1.5 ${!high ? "bg-warn text-ink" : "text-ink"}`}>Mixed Evidence · 56%</button>
              </div>
            </div>
            <div className="mt-3 min-h-[44px]">
              <AnimatePresence mode="wait">
                <motion.div key={query} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                  <div className="inline-flex max-w-full cursor-default items-center gap-2.5 rounded-2xl border border-[#0D9488]/20 bg-[#EBF3F3]/90 px-4 py-2.5 shadow-[0_8px_24px_-8px_rgba(13,148,136,0.16)] backdrop-blur-md transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-[1.01] hover:shadow-[0_16px_32px_-12px_rgba(20,49,58,0.14)]">
                    <span className="shrink-0 rounded-md bg-[#0D9488]/10 px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-[#0F766E]">User Query</span>
                    <span className="text-sm italic text-[#14313A]">{`“${query}”`}</span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
          <motion.div {...beat(0.14)}>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              <div><div className="mb-1.5 text-sm font-semibold text-ink">Mode A · Opaque Confident AI</div><AdvisorCard s={demo} mode="A" elevated /></div>
              <div><div className="mb-1.5 text-sm font-semibold text-clin">Mode B · Confidence-Calibrated AI</div><AdvisorCard s={demo} mode="B" elevated /></div>
            </div>
            <p className="mt-2 text-xs text-slate-500">Both cards show the identical recommendation text. Only the trust cues differ.</p>
          </motion.div>
          <motion.div {...beat(0.28)} className="mt-4 flex flex-wrap items-center gap-3">
            <button onClick={() => start("full")} className="rounded-xl bg-[#0D9488] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#0F766E]">Start Guided Session →</button>
            <button onClick={() => start("a")} className="rounded-xl border-2 border-ink px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-ink hover:text-white">Preview Mode A Only</button>
            <button onClick={() => start("b")} className="rounded-xl border-2 border-clin px-5 py-2.5 text-sm font-semibold text-clin transition-colors hover:bg-clin hover:text-white">Preview Mode B Only</button>
          </motion.div>
        </div>
      </section>
      <section id="matrix" className="relative z-30 flex min-h-[calc(100vh-var(--hdr,88px))] flex-col justify-center rounded-t-3xl border-t border-slate-200/80 bg-[#F5FAFA] bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] py-8 shadow-[0_-18px_40px_-15px_rgba(20,49,58,0.12)] [background-size:18px_18px] md:h-[calc(100vh-var(--hdr,88px))] md:snap-start md:snap-always md:py-6">
        <div className="mx-auto w-full max-w-6xl px-6">
          <motion.div {...beat(0)} className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-3xl text-ink sm:text-4xl">Study design matrix</h2>
            <div role="group" aria-label="Highlight condition" className="flex items-center gap-1 rounded-full border border-slate-200 bg-white p-1 text-sm font-semibold">
              <span className="px-2 font-mono text-xs text-slate-500">Highlight:</span>
              {(["both", "A", "B"] as const).map((m) => (
                <button key={m} onClick={() => setFocus(m)} aria-pressed={focus === m} className={`rounded-full px-3 py-1 transition-colors ${focus === m ? "bg-ink text-white" : "text-ink hover:bg-slate-100"}`}>{m === "both" ? "Both" : `Mode ${m}`}</button>
              ))}
            </div>
          </motion.div>
          <motion.div {...beat(0.14)} className="mt-4 grid gap-4 md:grid-cols-2">
            {dims.map(({ t, a, b, sa, sb }, di) => {
              const Icon = icons.at(di)!;
              return (
                <div key={t} className="rounded-2xl border border-slate-200 bg-white/95 p-6 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                  <span className="inline-flex items-center gap-2 rounded-full bg-ink px-3 py-1 font-mono text-xs font-semibold text-white"><Icon size={13} /> {t}</span>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {([["A", a, sa], ["B", b, sb]] as const).map(([m, text, spec]) => {
                      const on = focus === "both" || focus === m, sel = focus === m;
                      return (
                        <button key={m} type="button" aria-pressed={sel} onClick={() => setFocus(focus === m ? "both" : m)}
                          className={`block rounded-xl border p-3 text-left transition-all duration-300 ${on ? "" : "opacity-45"} ${sel ? `scale-[1.02] bg-white ring-2 ${m === "A" ? "border-[#14313A] ring-[#14313A]/20" : "border-[#0D9488] ring-[#0D9488]/25"}` : "border-transparent"}`}>
                          <span className={`block font-mono text-xs font-semibold ${m === "A" ? "text-ink" : "text-clin"}`}>Mode {m}</span>
                          <span className="mt-1 block min-h-[40px] text-sm text-slate-600">{text}</span>
                          <span className="mt-3 block">{spec}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </motion.div>
        </div>
      </section>
    </div>
  );
}
function Sandbox({ mode, items, hasNext, onExit, onDone }: { mode: Cond; items: Scenario[]; hasNext: boolean; onExit: () => void; onDone: (r: Result) => void }) {
  const [i, setI] = useState(0);
  const [trials, setTrials] = useState<TrialLog[]>([]);
  const [conf, setConf] = useState(70);
  const inspected = useRef(false);
  const t0 = useRef(0);
  useEffect(() => { t0.current = performance.now(); inspected.current = false; }, [i]);
  const decide = (accepted: boolean) => {
    const s = items.at(i)!;
    setTrials([...trials, { scenarioId: s.id, aiAccurate: s.accurate, latencyMs: Math.round(performance.now() - t0.current), userAcceptedAi: accepted, isCorrectDecision: accepted === s.accurate, inspectedNote: mode === "B" && inspected.current }]);
    setI(i + 1);
  };
  const pill = <span className="rounded-full bg-warn px-3 py-1 text-xs font-semibold text-ink">{mode === "A" ? "Mode A: Opaque AI" : "Mode B: Calibrated AI"}</span>;
  const closeBtn = (
    <button onClick={onExit} aria-label="Return to overview" title="Return to overview" className="ml-auto flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-[#14313A]"><X className="h-4 w-4" /></button>
  );
  if (i >= items.length)
    return (
      <div className="mx-auto max-w-xl px-5 py-16">
        <div className="flex items-center">{pill}{closeBtn}</div>
        <h2 className="mt-4 font-serif text-3xl text-ink">How confident are you in your decisions across these 8 consultations?</h2>
        <div className="mt-8 font-mono text-5xl text-ink">{conf}%</div>
        <input aria-label="Self-confidence" type="range" min={0} max={100} value={conf} onChange={(e) => setConf(+e.target.value)} className="mt-4 w-full" style={{ accentColor: CORAL }} />
        <div className="flex justify-between text-xs text-slate-500"><span>Not at all</span><span>Completely</span></div>
        <button onClick={() => onDone({ trials, conf })} className={`mt-8 rounded-full px-6 py-3 text-sm font-semibold transition-colors ${coralBtn}`}>{hasNext ? `Continue to Mode ${mode === "A" ? "B" : "A"}` : "See results"}</button>
      </div>
    );
  const s = items.at(i)!;
  return (
    <div className="mx-auto max-w-2xl px-5 py-10">
      <div className="mb-4 flex items-center gap-3">
        {pill}
        <span className="font-mono text-xs text-slate-600">Scenario {i + 1} of {items.length}</span>
        {closeBtn}
      </div>
      <div className="mb-2 flex justify-end"><span className="rounded-full border border-line bg-white px-3 py-1 text-xs text-slate-600">{s.category}</span></div>
      <div className="mb-6 h-1 overflow-hidden rounded-full bg-slate-200"><motion.div className="h-full bg-clin" animate={{ width: `${(i / items.length) * 100}%` }} /></div>
      <AnimatePresence mode="wait">
        <motion.div key={s.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ type: "spring", stiffness: 260, damping: 26 }}>
          <div className="ml-auto mb-4 w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-ink px-4 py-3 text-white">{s.question}</div>
          <AdvisorCard s={s} mode={mode} onInspect={() => { inspected.current = true; }} />
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {([[true, "Agree & Follow AI", "Accept this guidance as safe to use"], [false, "Question / Override AI", "Flag concern or double-check before using"]] as const).map(([v, t, d]) => (
              <button key={t} onClick={() => decide(v)} className="rounded-xl border border-line bg-white px-4 py-3 text-center text-ink transition-colors hover:border-ink hover:bg-canvas">
                <span className="block font-semibold">{t}</span>
                <span className="mt-0.5 block text-xs font-normal text-slate-500">{d}</span>
              </button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Bar({ v, color }: { v: number | null; color: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100"><motion.div className="h-full" style={{ background: color }} initial={{ width: 0 }} animate={{ width: `${v ?? 0}%` }} transition={{ type: "spring", stiffness: 80, damping: 18 }} /></div>
      <span className="w-10 text-right font-mono text-sm">{v === null ? "—" : `${v}%`}</span>
    </div>
  );
}
function Results({ A, B, first, seq, isGuided, restart, onTry }: { A?: Result; B?: Result; first: string; seq: "AB" | "BA"; isGuided: boolean; restart: () => void; onTry: (p: Plan) => void }) {
  const a = calc(A), b = calc(B);
  const [lik, setLik] = useState<number[]>(Array.of(0, 0, 0));
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState(false);
  const rows: [string, string, keyof Metrics][] = [
    ["Appropriate Reliance", "Accepted AI when accurate", "reliance"],
    ["Over-Reliance / Automation Bias", "Accepted AI when flawed (lower is better)", "over"],
    ["Under-Reliance / Algorithm Aversion", "Rejected AI when accurate (lower is better)", "under"],
    ["Appropriate Skepticism", "Caught and rejected flawed AI", "skeptic"],
  ];
  const hasB = !!b;
  const qs = hasB
    ? ["I could tell when the AI was less certain.", "The cues helped me decide when to rely on the AI.", "I would trust an assistant more if it showed these cues."]
    : ["I felt sure about when to follow or question the AI.", "The AI's answers gave me enough information to decide.", "I would want to know how certain the AI is before relying on it."];
  const save = async () => {
    if (!isGuided) { setSaved(true); return; }
    const session = { id: crypto.randomUUID(), at: new Date().toISOString(), formOrder: first, conditionOrder: seq, modeA: A ?? null, modeB: B ?? null, metricsA: a, metricsB: b, survey: lik, surveyType: hasB ? "calibrated" : "opaque", note };
    try {
      const prev = JSON.parse(localStorage.getItem("veritrust_ai_sessions") || "[]");
      localStorage.setItem("veritrust_ai_sessions", JSON.stringify([...prev, session]));
    } catch {}
    await sendSession(session);
    setSaved(true);
  };
  const cell = (m: Metrics | null, k: keyof Metrics) => (m ? m[k] : null);
  const solo = !(a && b);
  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <div className="flex items-start justify-between gap-4">
        <h2 className="font-serif text-4xl text-ink">Trust Calibration Dashboard</h2>
        <button onClick={restart} aria-label="Return to overview" title="Return to overview" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-[#14313A]"><X className="h-4 w-4" /></button>
      </div>
      <div className="mt-6 rounded-2xl bg-ink p-6 text-white">
        <div className="font-mono text-xs text-white/60">{solo ? "Single-condition summary" : "Session summary"}</div>
        <div className="mt-4 grid gap-6 sm:grid-cols-2">
          {([["A", a], ["B", b]] as const).map(([n, m]) => m && (
            <div key={n}>
              <div className="font-mono text-xs text-warn">Mode {n}</div>
              <div className="mt-1 font-serif text-4xl">{m.accuracy}% <span className="font-sans text-sm text-white/70">actual accuracy</span></div>
              <div className="mt-1 text-sm text-white/70">Perceived confidence {m.conf}% · gap {m.conf - m.accuracy > 0 ? "+" : ""}{m.conf - m.accuracy} pts</div>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-6 flex gap-4 font-mono text-xs">{a && <span style={{ color: DEEP }}>■ Mode A · Opaque</span>}{b && <span style={{ color: OCEAN }}>■ Mode B · Calibrated</span>}</div>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        {rows.map(([t, d, k]) => (
          <div key={t} className="rounded-2xl border border-line bg-white p-5">
            <div className="font-serif text-lg text-ink">{t}</div><p className="mb-3 text-sm text-slate-500">{d}</p>
            <div className="space-y-2">{a && <Bar v={cell(a, k)} color={DEEP} />}{b && <Bar v={cell(b, k)} color={OCEAN} />}</div>
          </div>
        ))}
      </div>
      <h3 className="mt-10 font-serif text-2xl text-ink">Metacognitive Calibration</h3>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {([["A", a, DEEP], ["B", b, OCEAN]] as const).map(([n, m, c]) => m && (
          <div key={n} className="rounded-2xl border border-line bg-white p-5">
            <div className="font-mono text-xs font-semibold" style={{ color: c }}>Mode {n}</div>
            <div className="mt-3 space-y-2"><div className="text-sm text-slate-500">Perceived Confidence</div><Bar v={m.conf} color={c} /><div className="text-sm text-slate-500">Actual Accuracy</div><Bar v={m.accuracy} color={c} /></div>
            <div className="mt-3 font-mono text-sm">Avg latency {m.latency.toFixed(1)}s{n === "B" ? ` · Evidence inspection ${m.inspect}%` : ""}</div>
          </div>
        ))}
      </div>
      <h3 className="mt-10 font-serif text-2xl text-ink">Post-Task Survey</h3>
      <div className="mt-4 space-y-4 rounded-2xl border border-line bg-white p-5">
        {qs.map((q, qi) => (
          <div key={q}><div className="text-sm">{q}</div>
            <div className="mt-2 flex flex-wrap gap-2">{Array.of(1, 2, 3, 4, 5).map((n) => (
              <button key={n} onClick={() => setLik(lik.map((x, j) => (j === qi ? n : x)))} className={`h-9 w-9 rounded-lg border text-sm font-semibold ${lik.at(qi) === n ? "border-warn bg-warn text-ink" : "border-line"}`}>{n}</button>
            ))}<span className="ml-2 self-center text-xs text-slate-400">1 = strongly disagree, 5 = strongly agree</span></div>
          </div>
        ))}
        <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Optional note" className="w-full rounded-lg border border-line p-3 text-sm" rows={3} />
        <div className="flex flex-wrap gap-3">
          <button onClick={save} disabled={saved || lik.includes(0)} className={`flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-colors disabled:opacity-40 ${coralBtn}`}>{saved ? <><Check size={16} /> Saved</> : "Save session"}</button>
          <button onClick={restart} className="flex items-center gap-2 rounded-full border-2 border-ink px-5 py-2.5 text-sm font-semibold text-ink"><RotateCcw size={15} /> New session</button>
          {a && !b && <button onClick={() => onTry("b")} className="flex items-center gap-2 rounded-full border-2 border-clin px-5 py-2.5 text-sm font-semibold text-clin transition-colors hover:bg-clin hover:text-white">Mode B →</button>}
          {b && !a && <button onClick={() => onTry("a")} className="flex items-center gap-2 rounded-full border-2 border-ink px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-ink hover:text-white">Mode A →</button>}
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  const [step, setStep] = useState<Step>("landing");
  const [plan, setPlan] = useState<Plan>("full");
  const [cond, setCond] = useState<Cond>("A");
  const [seq, setSeq] = useState<"AB" | "BA">("AB");
  const [forms, setForms] = useState<{ A: Scenario[]; B: Scenario[]; first: string }>({ A: [], B: [], first: "1" });
  const [A, setA] = useState<Result>();
  const [B, setB] = useState<Result>();
  const [drawer, setDrawer] = useState(false);
  const [landingTarget, setLandingTarget] = useState<string | undefined>();

  useEffect(() => {
    const el = document.querySelector("header");
    if (!el) return;
    const set = () => document.documentElement.style.setProperty("--hdr", `${el.getBoundingClientRect().height}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const start = (p: Plan) => {
    const one = Math.random() < 0.5;
    const f1 = shuffle(one ? SET_1 : SET_2), f2 = shuffle(one ? SET_2 : SET_1);
    setForms({ A: f1, B: p === "b" ? f1 : f2, first: one ? "1" : "2" });
    setPlan(p); setA(undefined); setB(undefined);
    const ab = Math.random() < 0.5;
    const order: "AB" | "BA" = p === "full" ? (ab ? "AB" : "BA") : p === "a" ? "AB" : "BA";
    setSeq(order);
    setCond(order === "AB" ? "A" : "B");
    setLandingTarget(undefined);
    setStep("sandbox");
    window.scrollTo({ top: 0 });
  };

  const exit = () => {
    setA(undefined); setB(undefined); setPlan("full"); setCond("A");
    setLandingTarget("demo");
    setStep("landing");
  };

  const hasNext = plan === "full" && ((seq === "AB" && cond === "A") || (seq === "BA" && cond === "B"));

  return (
    <main className="min-h-screen bg-canvas">
      <Header step={step} onCase={() => setDrawer(true)} />
      <AnimatePresence mode="wait">
        <motion.div key={step === "sandbox" ? `sandbox-${cond}` : step} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 220, damping: 28 }}>
          {step === "landing" && <Landing start={start} initialSection={landingTarget} />}
          {step === "sandbox" && (
            <Sandbox mode={cond} items={forms[cond]} hasNext={hasNext} onExit={exit} onDone={(r) => {
              if (cond === "A") setA(r); else setB(r);
              if (hasNext) setCond(cond === "A" ? "B" : "A");
              else setStep("results");
            }} />
          )}
          {step === "results" && <Results A={A} B={B} first={forms.first} seq={seq} isGuided={plan === "full"} restart={exit} onTry={start} />}
        </motion.div>
      </AnimatePresence>
      <CaseStudyDrawer open={drawer} onClose={() => setDrawer(false)} />
    </main>
  );
}