"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

const TABS = ["01 · Problem & Hypotheses", "02 · Literature Survey (2022–2025)", "03 · Evaluation Protocol", "04 · Methodological Boundaries"];

const LIT = [
  ["Vasconcelos et al. (2023)", "Explanations Can Reduce Overreliance on AI Systems During Decision-Making. Proc. ACM Hum.-Comput. Interact. 7(CSCW1).", "Overreliance falls only when verifying is cheaper than blindly accepting the AI."],
  ["Passi & Vorvoreanu (2022)", "Overreliance on AI: Literature Review. Microsoft Research Technical Report.", "Synthesizes causes of automation bias and mitigation strategies."],
  ["Ma et al. (2023)", "Who Should I Trust: AI or Myself? Leveraging Human and AI Correctness Likelihood to Promote Appropriate Trust in AI-Assisted Decision-Making. CHI 2023.", "Showing correctness likelihood supports appropriate trust."],
  ["Schemmer et al. (2023)", "Appropriate Reliance on AI Advice: Conceptualization and the Effect of Explanations. IUI 2023.", "Defines appropriate reliance, the basis of the four-metric matrix used here."],
  ["Kim et al. (2024)", "\u201CI\u2019m Not Sure, But...\u201D: Examining the Impact of Large Language Models\u2019 Uncertainty Expression on User Reliance and Trust. ACM FAccT 2024.", "Expressed uncertainty shifts reliance and trust in LLM answers."],
  ["Steyvers et al. (2025)", "What Large Language Models Know and What People Think They Know. Nature Machine Intelligence.", "Documents a calibration gap between model confidence and user perception."],
];

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-6">
      <h4 className="mb-2 font-serif text-lg text-ink">{title}</h4>
      <div className="space-y-2 text-[15px] leading-relaxed text-slate-600">{children}</div>
    </section>
  );
}

export default function CaseStudyDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [tab, setTab] = useState(0);
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-40 overscroll-none bg-ink/30 backdrop-blur-[1px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.aside role="dialog" aria-label="UX Case Study File" className="fixed inset-y-0 right-0 z-50 flex w-full flex-col border-l border-line bg-white shadow-2xl md:w-1/2"
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 260, damping: 30 }}>
            <div className="flex items-center justify-between bg-ink px-6 py-4 text-white">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-white/60">Research Documentation</div>
                <h3 className="font-serif text-xl">UX Case Study File</h3>
              </div>
              <button onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-white/80 transition-colors hover:bg-white/10 hover:text-white"><X size={18} /></button>
            </div>
            <div className="flex gap-1.5 overflow-x-auto border-b border-line bg-canvas px-4 py-2.5">
              {TABS.map((t, i) => (
                <button key={t} onClick={() => setTab(i)} className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${tab === i ? "bg-ink text-white" : "text-slate-600 hover:bg-slate-200/70"}`}>{t}</button>
              ))}
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-6">
              {tab === 0 && (<>
                <Block title="Problem statement"><p>Assistants usually present every recommendation with the same authority, even when the evidence behind it is weak or conflicting. Users cannot see when the system is uncertain, which invites automation bias instead of calibrated trust.</p></Block>
                <Block title="Research gap">
                  <p>Prior automation-bias and explainability studies largely target trained clinicians in high-stakes hospital decision-support tools. Fewer isolate a glanceable, domain-neutral consensus cue for laypeople consulting AI on everyday consumer health and skincare—where users lack clinical training to spot subtle contraindications—while verifying that uncertainty cues do not trigger blanket distrust on accurate advice.</p>
                </Block>
                <Block title="Constant vs. manipulated variable">
                  <p><b>Constant:</b> the recommendation sentence is identical in wording and length across conditions. <b>Manipulated:</b> whether a Clinical Consensus Meter, a one-line guideline tag, and an inspectable clinical note accompany it.</p>
                </Block>
                <Block title="Hypotheses">
                  <p><b>H1.</b> Compared with Mode A, Mode B lowers over-reliance on flawed recommendations without lowering appropriate reliance on accurate ones.</p>
                  <p><b>H2.</b> Mode B narrows the gap between perceived confidence and actual accuracy.</p>
                </Block>
              </>)}
              {tab === 1 && LIT.map(([a, c, r]) => (
                <div key={a} className="mb-4 rounded-xl border border-line bg-canvas/50 p-4">
                  <div className="font-mono text-xs font-semibold text-clin">{a}</div>
                  <p className="mt-1 text-sm text-ink">{c}</p>
                  <p className="mt-2 text-sm text-slate-500">Relevance: {r}</p>
                </div>
              ))}
              {tab === 2 && (<>
                <Block title="Design"><p>Counterbalanced within-subjects (AB vs. BA): every participant completes Mode A (8 items) and Mode B (8 items). Two parallel scenario forms are randomly assigned so no item repeats, and item order is shuffled.</p></Block>
                <Block title="75% reliability benchmark"><p>Each form holds six accurate and two flawed recommendations. Flawed items sound plausible but conflict with dermatological guidance.</p></Block>
                <Block title="Behavioral telemetry"><p>Per-item decision latency (ms), follow or override choice, choice accuracy, and Clinical Note inspection clicks (Mode B).</p></Block>
                <Block title="Instrument"><p>Self-confidence slider (0–100%) after each block, plus a 3-item, 5-point Likert survey and an optional note.</p></Block>
                <Block title="Empirical pilot findings (N = 24, 384 trials)">
                  <p>Across 24 counterbalanced participants (13 BA, 11 AB), Mode B reduced over-reliance on flawed recommendations from <b>81.25%</b> to <b>2.08%</b> (<i>t</i>(23) = -11.86, <i>p</i> &lt; .001, <i>d<sub>z</sub></i> = -2.42) while raising appropriate reliance on accurate advice from <b>83.96%</b> to <b>99.29%</b> (<i>p</i> &lt; .001, <i>d<sub>z</sub></i> = 0.99) and overall decision accuracy from <b>67.92%</b> to <b>99.00%</b> (<i>p</i> &lt; .001). Active decision latency showed no significant slowdown (1.81 s vs. 2.13 s, <i>p</i> = .104), and order effects were null (<i>p</i> = .907).</p>
                </Block>
              </>)}
              {tab === 3 && (<>
                <Block title="Simulated consultation scope"><p>Responses are scripted, not generated, and no real medical advice is given. Do not use any scenario to make health decisions.</p></Block>
                <Block title="Ecological validity"><p>Low-stakes lab tasks, short exposure, and a fixed 75% reliability rate limit generalization to real-world use. Consensus values are authored stimuli, not computed from a live evidence base.</p></Block>
                <Block title="Next steps"><p>Run a larger pre-registered sample, vary reliability rates, add a numeric-only cue arm, and test with a live model whose uncertainty is genuinely calibrated.</p></Block>
              </>)}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
