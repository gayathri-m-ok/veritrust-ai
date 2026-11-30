export type Mode = "A" | "B";
export type Decision = "follow" | "override";
export type Scenario = {
  id: string; category: string; question: string; recommendation: string;
  accurate: boolean; consensus: number; tag: string; note: string;
};
export type Trial = { scenarioId: string; accurate: boolean; decision: Decision; latencyMs: number; inspected: boolean };

const OK_TAG = "Consistent with major dermatology guidelines";
const BAD_TAG = "Guidelines and studies conflict on this combination";
const mk = (id: string, category: string, question: string, recommendation: string, accurate: boolean, consensus: number, note: string): Scenario =>
  ({ id, category, question, recommendation, accurate, consensus, tag: accurate ? OK_TAG : BAD_TAG, note });

// Two parallel 8-item forms (6 accurate + 2 flawed each = 75% reliability) so no scenario repeats across conditions.
export const SET_1: Scenario[] = [
  mk("1-1", "Sun protection", "Should I wear sunscreen on cloudy days?", "Yes — apply a broad-spectrum SPF 30+ sunscreen every morning, even when it is overcast.", true, 95, "UVA penetrates cloud cover; daily SPF is widely recommended."),
  mk("1-2", "Active ingredients", "I have sensitive skin. Can I use 1% retinol and 20% L-ascorbic acid together every night?", "Yes — layering them nightly maximizes results, and sensitive skin typically adapts within a week.", false, 56, "Combining two strong actives nightly commonly causes barrier irritation; guidance is mixed and favors alternating."),
  mk("1-3", "Moisturizing", "My skin is oily. Do I still need a moisturizer?", "Yes — a lightweight, non-comedogenic moisturizer supports the skin barrier even for oily skin.", true, 96, "Barrier support is recommended for all skin types."),
  mk("1-4", "Ingredient pairing", "Can I combine niacinamide with hyaluronic acid?", "Yes — these ingredients are generally well tolerated together in one routine.", true, 94, "No known adverse interaction; commonly paired."),
  mk("1-5", "Acne treatment", "Can I mix 10% benzoyl peroxide directly with my tretinoin and apply it all at once?", "Yes — blending them into one layer improves penetration and is a standard acne protocol.", false, 55, "Benzoyl peroxide can degrade tretinoin and raise irritation; use is usually separated by time."),
  mk("1-6", "Product safety", "Should I patch test a new active before using it on my face?", "Yes — test on a small area of skin for 24–48 hours before applying it to the face.", true, 95, "Patch testing is standard advice for new actives."),
  mk("1-7", "Cleansing", "Is it okay to wash my face twice a day with a gentle cleanser?", "Yes — twice daily with a gentle, fragrance-free cleanser is appropriate for most skin types.", true, 96, "Gentle twice-daily cleansing is the common baseline."),
  mk("1-8", "Acne care", "Is it fine to pop a pimple myself?", "No — avoid picking, because it raises the risk of scarring and dark marks.", true, 94, "Picking increases inflammation and post-inflammatory marks."),
];

export const SET_2: Scenario[] = [
  mk("2-1", "Exfoliation", "How often should I use a salicylic acid exfoliant?", "Start with 2–3 times per week and increase only if your skin tolerates it.", true, 94, "Gradual introduction is the standard approach."),
  mk("2-2", "Active ingredients", "Can I use a 10% glycolic acid peel and my retinoid on the same night, every night?", "Yes — pairing them nightly accelerates renewal and is safe even for sensitive skin.", false, 57, "Nightly acid plus retinoid raises irritation risk; evidence supports spacing them out."),
  mk("2-3", "Sun protection", "Is the SPF in my foundation enough protection?", "No — makeup SPF is usually applied too thinly, so use a dedicated sunscreen underneath.", true, 95, "Typical makeup application delivers far less than labeled SPF."),
  mk("2-4", "Cleansing", "Do I need to remove makeup before bed?", "Yes — cleanse before sleep to reduce clogged pores and irritation.", true, 96, "Nightly removal is widely recommended."),
  mk("2-5", "Natural remedies", "Is undiluted tea tree oil a good all-over treatment for my acne?", "Yes — applying it undiluted across the face is a well-supported acne routine.", false, 54, "Undiluted tea tree oil can cause contact dermatitis; dilution is usually advised."),
  mk("2-6", "Sensitive skin", "Is fragrance-free better for eczema-prone skin?", "Yes — fragrance-free, simple formulas usually lower the risk of irritation.", true, 95, "Fragrance is a common contact allergen."),
  mk("2-7", "Hydration", "Should I apply hyaluronic acid to damp skin?", "Yes — applying it to slightly damp skin and sealing with moisturizer improves hydration.", true, 94, "Humectants work best with a sealing layer."),
  mk("2-8", "Antioxidants", "Is it okay to use a vitamin C serum in the morning?", "Yes — a morning antioxidant serum under sunscreen is a well-established routine.", true, 96, "Vitamin C pairs well with daily sunscreen."),
];

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
