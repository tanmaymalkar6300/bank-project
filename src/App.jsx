import React, { useMemo, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Calculator, Bell, ShieldCheck, FileCheck2, SlidersHorizontal, TrendingUp, Banknote, CheckCircle2, Info, Award } from "lucide-react";

/**
 * Personalized Loan Recommender – Patent-Ready Enhanced Prototype
 * ---------------------------------------------------------------
 * Single-file React prototype that adds patent-oriented features:
 *  - Hybrid Risk Analysis Engine (rules + behavior + statement signals)
 *  - Dynamic AI What-if Simulator (scenario-driven risk delta)
 *  - Explainable Recommendation Stub (feature contribution breakdown)
 *  - Adaptive KYC Document Recommender
 *  - Gamified Eligibility Improvement Path + progress tracking
 *  - Privacy-preserving edge computations (client-only, mocked)
 *  - Multi-lender Negotiation Engine (simulated offer negotiation)
 *
 * NOTE: This prototype uses mocked data and heuristics. For production,
 * connect to secure backend services, lender APIs, and ML models (with audit).
 */

// -------------------- Utilities --------------------
const currency = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(n || 0));

function emi({ principal, annualRatePct, months }) {
  const r = (annualRatePct / 100) / 12;
  if (!months || months <= 0) return 0;
  if (r === 0) return principal / months;
  const factor = Math.pow(1 + r, months);
  return (principal * r * factor) / (factor - 1);
}

// -------------------- Mock Lenders --------------------
const LENDERS = [
  { id: "axis", name: "Axis Bank", baseRate: 10.5, type: ["PERSONAL","AUTO"], minScore: 650, maxTenure: 72 },
  { id: "hdfc", name: "HDFC Bank", baseRate: 10.99, type: ["PERSONAL","AUTO","HOME"], minScore: 680, maxTenure: 240 },
  { id: "sbi", name: "SBI", baseRate: 9.5, type: ["HOME","AUTO"], minScore: 660, maxTenure: 360 },
  { id: "icici", name: "ICICI", baseRate: 11.25, type: ["PERSONAL"], minScore: 700, maxTenure: 60 },
  { id: "nbfcx", name: "NBFC X", baseRate: 12.99, type: ["PERSONAL","AUTO"], minScore: 640, maxTenure: 84 },
];

// -------------------- Hybrid Risk Analysis Engine --------------------
// Combine credit score, income stability, statement-derived signals, and behavior.
function hybridRiskScore(profile, loan, behaviorSignals = {}) {
  // profile: { creditScore, monthlyIncome, activeEmi, employmentMonths, employmentType }
  // loan: { amount, tenureMonths }
  const { creditScore = 700, monthlyIncome = 40000, activeEmi = 0, employmentMonths = 12 } = profile;
  const { amount = 100000, tenureMonths = 36 } = loan;

  // Component 1: Credit component (0-40)
  const creditComp = Math.max(0, Math.min(40, ((creditScore - 500) / 300) * 40));

  // Component 2: Capacity component (0-30) based on surplus / tentative EMI
  const tentativeEmi = emi({ principal: amount, annualRatePct: 12.5, months: tenureMonths });
  const surplus = Math.max(0, monthlyIncome - (activeEmi || 0));
  const capacityRaw = surplus / Math.max(1, tentativeEmi * 2); // aggressive safety factor
  const capacityComp = Math.max(0, Math.min(30, capacityRaw * 30));

  // Component 3: Stability (0-15)
  const stabilityComp = Math.max(0, Math.min(15, (employmentMonths / 60) * 15));

  // Component 4: Statement-derived signal (0-10) - mock: income inflow regularity
  const statementSignal = behaviorSignals.statementRegularity ?? 0.7; // 0..1
  const statementComp = Math.max(0, Math.min(10, statementSignal * 10));

  // Component 5: Behavior & engagement (0-5) - opens emails, uses simulator
  const behaviorComp = Math.max(0, Math.min(5, (behaviorSignals.engagementScore || 0) * 5));

  const rawScore = creditComp + capacityComp + stabilityComp + statementComp + behaviorComp;
  // Normalize and clamp (1..99)
  const normalized = Math.round(Math.max(1, Math.min(99, rawScore)));

  // Also return components for explainability
  return {
    score: normalized,
    components: {
      creditComp: Math.round(creditComp),
      capacityComp: Math.round(capacityComp),
      stabilityComp: Math.round(stabilityComp),
      statementComp: Math.round(statementComp),
      behaviorComp: Math.round(behaviorComp),
      tentativeEmi: Math.round(tentativeEmi),
    }
  };
}

// -------------------- Explainable Recommendation (XAI Stub) --------------------
function explainRecommendation(profile, loan, chosenOffer, scoreComponents) {
  // Creates a human readable explanation; in production, use SHAP or LIME
  const reasons = [];
  if (scoreComponents.creditComp < 10) reasons.push("Credit score is a limiting factor.");
  if (scoreComponents.capacityComp < 10) reasons.push("Monthly surplus vs tentative EMI is low.");
  if (scoreComponents.stabilityComp < 5) reasons.push("Short employment history.");
  if (reasons.length === 0) reasons.push("Strong fit for standard lending policies.");

  return {
    why: reasons,
    contribution: {
      lenderRate: chosenOffer?.rate ?? "—",
      scoreBreakdown: scoreComponents,
      suggestedActions: [
        "Reduce credit utilization to under 30%",
        "Increase tenure to lower EMI",
        "Document additional income streams"
      ]
    }
  };
}

// -------------------- Adaptive KYC Document Checklist --------------------
function adaptiveDocs(profile, product) {
  const base = ["Aadhaar", "PAN", "Recent Photo", "Address Proof"];
  const salaried = ["Last 3 months Salary Slips", "6 months Bank Statement", "Form 16 or ITR (if available)"];
  const self = ["6-12 months Bank Statement", "ITR AY1–AY2", "Business Registration / GST"];
  const freelancer = ["Client contracts / invoices", "6 months Bank Statements", "PAN"];
  const productSpecific = product === "HOME" ? ["Property Papers / Agreement"] : product === "AUTO" ? ["Vehicle Quotation / RC (if used)"] : [];

  let arr = [...base, ...(profile.employmentType === "SALARIED" ? salaried : profile.employmentType === "SELF" ? self : freelancer), ...productSpecific];
  // Smart reduction: if user uploads a bank statement in proof step, omit bank-statement from checklist
  // (handled at upload step). Here we just return tailored list.
  return arr;
}

// -------------------- Gamification: Eligibility Improvement Plan --------------------
function generateImprovementPlan(profile, scoreComponents) {
  const actions = [];
  if (scoreComponents.creditComp < 20) actions.push({ id: 'credit_util', title: 'Reduce credit utilization', desc: 'Keep credit card balances < 30% of limit', impact: 8 });
  if (scoreComponents.capacityComp < 15) actions.push({ id: 'increase_income', title: 'Add documented income', desc: 'Add part-time documented income or salary hike', impact: 10 });
  if (scoreComponents.stabilityComp < 8) actions.push({ id: 'stability', title: 'Stabilize employment', desc: 'Maintain continuous employment for 6+ months', impact: 6 });
  if (actions.length === 0) actions.push({ id: 'maintain', title: 'Maintain profile', desc: 'Keep financial behaviour stable', impact: 2 });
  return actions;
}

// -------------------- Negotiation Engine (Simulated) --------------------
async function negotiateWithLenders(offers, targetRate) {
  // Simulate round-robin negotiation: if lender within 0.5% of target, they may match
  const negotiated = offers.map(o => ({ ...o }));
  const results = [];
  for (const o of negotiated) {
    // Simulate latency
    await new Promise(r => setTimeout(r, 120));
    // Mock chance to reduce rate
    const delta = Math.random() * 0.7; // 0..0.7
    const newRate = +(o.rate - delta).toFixed(2);
    results.push({ ...o, negotiatedRate: Math.max(7.5, newRate) });
  }
  // Sort by negotiated rate
  results.sort((a,b) => a.negotiatedRate - b.negotiatedRate);
  return results;
}

// -------------------- Privacy-Preserving Stub --------------------
function edgeEncryptMock(data) {
  // In production use secure encryption / HE / secure enclave. Here we just hash a string for demonstration.
  const str = JSON.stringify(data);
  // simple hash-like stub (non-cryptographic) just to show concept
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
    h = h >>> 0;
  }
  return `edge-hash-${h}`;
}

// -------------------- Personalization / Rate shaping --------------------
function personalizedRates(profile, loan) {
  const { creditScore } = profile;
  const { type, tenureMonths } = loan;
  return LENDERS.filter(l => l.type.includes(type) && tenureMonths <= l.maxTenure).map(l => {
    const spread = (700 - Math.min(760, Math.max(620, creditScore))) / 25; // smaller spread
    const rate = Math.max(7.99, +(l.baseRate + spread).toFixed(2));
    return { lender: l.name, rate, id: l.id };
  }).sort((a,b) => a.rate - b.rate);
}

// -------------------- React Components --------------------
const Section = ({ icon: Icon, title, subtitle, children, right }) => (
  <div className="w-full bg-white rounded-2xl shadow p-5 md:p-7 flex flex-col gap-4">
    <div className="flex items-start justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-xl bg-gray-100"><Icon className="h-5 w-5" /></div>
        <div>
          <h3 className="text-lg md:text-xl font-semibold">{title}</h3>
          {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
        </div>
      </div>
      {right}
    </div>
    <div>{children}</div>
  </div>
);

export default function App() {
  const [profile, setProfile] = useState({
    name: "",
    creditScore: 700,
    monthlyIncome: 45000,
    activeEmi: 8000,
    employmentMonths: 18,
    employmentType: "SALARIED",
  });

  const [loan, setLoan] = useState({ type: "PERSONAL", amount: 300000, tenureMonths: 36 });
  const [behaviorSignals, setBehaviorSignals] = useState({ statementRegularity: 0.8, engagementScore: 0.6 });

  // Derived
  const offers = useMemo(() => personalizedRates(profile, loan), [profile, loan]);
  const bestOffer = offers[0];

  const hybrid = useMemo(() => hybridRiskScore(profile, loan, behaviorSignals), [profile, loan, behaviorSignals]);
  const risk = hybrid.score;

  const explain = useMemo(() => explainRecommendation(profile, loan, bestOffer, hybrid.components), [profile, loan, bestOffer, hybrid]);

  const [negotiatedOffers, setNegotiatedOffers] = useState([]);
  const [negotiating, setNegotiating] = useState(false);

  const docs = useMemo(() => adaptiveDocs(profile, loan.type), [profile, loan.type]);
  const improvementPlan = useMemo(() => generateImprovementPlan(profile, hybrid.components), [profile, hybrid.components]);

  const [gamificationState, setGamificationState] = useState({ progress: 0, completed: [] });

  // What-if simulator
  const [whatIf, setWhatIf] = useState({ amount: loan.amount, tenureMonths: loan.tenureMonths, shockScenario: 'none' });
  const whatIfEmi = useMemo(() => emi({ principal: whatIf.amount, annualRatePct: bestOffer?.rate ?? 12.5, months: whatIf.tenureMonths }), [whatIf, bestOffer]);

  // Edge privacy demonstration
  const [edgeHash, setEdgeHash] = useState(null);
  useEffect(() => { setEdgeHash(edgeEncryptMock({ profile, loan })); }, [profile, loan]);

  // Negotiation trigger
  async function startNegotiation() {
    setNegotiating(true);
    const res = await negotiateWithLenders(offers, bestOffer?.rate - 0.2);
    setNegotiatedOffers(res);
    setNegotiating(false);
  }

  // Gamification actions
  function completeAction(actionId) {
    if (gamificationState.completed.includes(actionId)) return;
    const newCompleted = [...gamificationState.completed, actionId];
    const added = improvementPlan.find(a => a.id === actionId)?.impact || 2;
    const newProgress = Math.min(100, gamificationState.progress + added);
    setGamificationState({ progress: newProgress, completed: newCompleted });
    // mimic behavior impact on signals
    setBehaviorSignals(s => ({ ...s, engagementScore: Math.min(1, s.engagementScore + 0.05) }));
  }

  // Scenario shock: job loss or income increase for what-if
  function applyShock(scenario) {
    if (scenario === 'job_loss') {
      setWhatIf(w => ({ ...w, amount: w.amount, tenureMonths: w.tenureMonths, shockScenario: 'job_loss' }));
      setBehaviorSignals(bs => ({ ...bs, statementRegularity: Math.max(0.2, bs.statementRegularity - 0.4) }));
    } else if (scenario === 'income_up') {
      setBehaviorSignals(bs => ({ ...bs, statementRegularity: Math.min(1, bs.statementRegularity + 0.15) }));
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-white to-white text-gray-900">
      <header className="max-w-6xl mx-auto px-4 md:px-6 pt-8 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">SmartLoan+ – Patent-Ready Prototype</h1>
            <p className="text-sm text-gray-600">Hybrid risk engine • Explainability • Adaptive KYC • Edge privacy demo</p>
          </div>
          <div className="hidden md:flex items-center gap-2 text-xs text-green-700">
            <ShieldCheck className="h-4 w-4" />
            <span>Edge privacy: local scoring (demo hash)</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 md:px-6 pb-20 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT: Inputs */}
        <div className="col-span-1 flex flex-col gap-6">
          <Section icon={SlidersHorizontal} title="Profile & Financials" subtitle="Enter financial details">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input className="col-span-2 border rounded-xl px-3 py-2" placeholder="Name" value={profile.name}
                onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} />
              <div>
                <label className="text-sm">Credit Score</label>
                <input type="number" className="w-full border rounded-xl px-3 py-2" value={profile.creditScore}
                  onChange={e => setProfile(p => ({ ...p, creditScore: +e.target.value }))} />
              </div>
              <div>
                <label className="text-sm">Monthly Income</label>
                <input type="number" className="w-full border rounded-xl px-3 py-2" value={profile.monthlyIncome}
                  onChange={e => setProfile(p => ({ ...p, monthlyIncome: +e.target.value }))} />
              </div>
              <div>
                <label className="text-sm">Active EMI</label>
                <input type="number" className="w-full border rounded-xl px-3 py-2" value={profile.activeEmi}
                  onChange={e => setProfile(p => ({ ...p, activeEmi: +e.target.value }))} />
              </div>
              <div>
                <label className="text-sm">Employment Months</label>
                <input type="number" className="w-full border rounded-xl px-3 py-2" value={profile.employmentMonths}
                  onChange={e => setProfile(p => ({ ...p, employmentMonths: +e.target.value }))} />
              </div>
              <div>
                <label className="text-sm">Employment Type</label>
                <select className="w-full border rounded-xl px-3 py-2" value={profile.employmentType}
                  onChange={e => setProfile(p => ({ ...p, employmentType: e.target.value }))}>
                  <option value="SALARIED">Salaried</option>
                  <option value="SELF">Self-employed</option>
                  <option value="FREELANCE">Freelancer</option>
                </select>
              </div>
            </div>
          </Section>

          <Section icon={Banknote} title="Loan Preferences" subtitle="Select product & tenure">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <select className="border rounded-xl px-3 py-2" value={loan.type} onChange={e => setLoan(l => ({ ...l, type: e.target.value }))}>
                <option value="PERSONAL">Personal</option>
                <option value="AUTO">Auto</option>
                <option value="HOME">Home</option>
              </select>
              <input type="number" className="border rounded-xl px-3 py-2" value={loan.amount}
                onChange={e => setLoan(l => ({ ...l, amount: +e.target.value }))} />
              <input type="number" className="border rounded-xl px-3 py-2" value={loan.tenureMonths}
                onChange={e => setLoan(l => ({ ...l, tenureMonths: +e.target.value }))} />
            </div>
          </Section>

          <Section icon={FileCheck2} title="Adaptive Document Checklist" subtitle="Tailored KYC documents">
            <ul className="list-disc pl-5 text-sm">
              {docs.map((d,i) => <li key={i}>{d}</li>)}
            </ul>
          </Section>
        </div>

        {/* RIGHT: Results (larger area) */}
        <div className="col-span-1 lg:col-span-2 flex flex-col gap-6">
          <Section icon={CheckCircle2} title="Hybrid Risk Score" subtitle="Combined rule-based + behavioral scoring"
            right={<span className={`px-3 py-1 rounded-full text-xs ${risk > 60 ? 'bg-green-100 text-green-700' : 'bg-rose-100 text-rose-700'}`}>{risk}/100</span>}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <div className="overflow-hidden rounded-xl border">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr><th className="p-3 text-left">Component</th><th className="p-3 text-left">Score</th></tr>
                    </thead>
                    <tbody>
                      <tr className="border-t"><td className="p-3">Credit</td><td className="p-3">{hybrid.components.creditComp}</td></tr>
                      <tr className="border-t"><td className="p-3">Capacity</td><td className="p-3">{hybrid.components.capacityComp}</td></tr>
                      <tr className="border-t"><td className="p-3">Stability</td><td className="p-3">{hybrid.components.stabilityComp}</td></tr>
                      <tr className="border-t"><td className="p-3">Statement Signal</td><td className="p-3">{hybrid.components.statementComp}</td></tr>
                      <tr className="border-t"><td className="p-3">Behaviour</td><td className="p-3">{hybrid.components.behaviorComp}</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="space-y-2">
                <div className="p-4 border rounded-xl">
                  <div className="text-sm">Estimated EMI (best)</div>
                  <div className="text-2xl font-bold">{currency(emi({ principal: loan.amount, annualRatePct: bestOffer?.rate ?? 12.5, months: loan.tenureMonths }))}</div>
                  <div className="text-xs text-gray-500">@ {bestOffer?.rate ?? '—'}%</div>
                </div>
                <div className="p-4 border rounded-xl">
                  <div className="flex items-center gap-2 text-sm"><TrendingUp className="h-4 w-4" /><span>Top Lender</span></div>
                  <div className="font-medium">{bestOffer?.lender ?? '—'}</div>
                  <div className="text-xs text-gray-500">Rate: {bestOffer?.rate ?? '—'}%</div>
                </div>
                <div className="p-4 border rounded-xl">
                  <div className="flex items-center gap-2 text-sm"><Info className="h-4 w-4" /><span>Edge Hash</span></div>
                  <div className="text-xs text-gray-500">{edgeHash}</div>
                </div>
              </div>
            </div>

            <div className="mt-4 text-sm text-gray-700">
              <strong>Explanation:</strong>
              <ul className="pl-5 list-disc">
                {explain.why.map((w,i) => <li key={i}>{w}</li>)}
              </ul>
            </div>
          </Section>

          <Section icon={TrendingUp} title="Offers & Negotiation" subtitle="Compare and request negotiation">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <div className="overflow-hidden rounded-xl border">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50"><tr><th className="p-3 text-left">Lender</th><th className="p-3 text-left">Rate</th><th className="p-3 text-left">EMI</th></tr></thead>
                    <tbody>
                      {offers.map(o => (
                        <tr key={o.id} className="border-t"><td className="p-3">{o.lender}</td><td className="p-3">{o.rate}%</td><td className="p-3">{currency(emi({ principal: loan.amount, annualRatePct: o.rate, months: loan.tenureMonths }))}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="space-y-2">
                <button className={`w-full py-2 rounded-xl ${negotiating ? 'bg-gray-400' : 'bg-indigo-600 text-white'}`} onClick={startNegotiation} disabled={negotiating}>
                  {negotiating ? 'Negotiating...' : 'Negotiate with lenders'}</button>
                {negotiatedOffers.length > 0 && (
                  <div className="p-3 border rounded-xl text-sm">
                    <div className="font-medium">Top negotiated rate: {negotiatedOffers[0].negotiatedRate}%</div>
                    <div className="text-xs text-gray-500">{negotiatedOffers[0].lender}</div>
                  </div>
                )}
              </div>
            </div>
          </Section>

          <Section icon={Calculator} title="What-if Simulator (AI-driven)" subtitle="Dynamic scenarios & shocks">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div>
                <label className="text-sm">Amount: {currency(whatIf.amount)}</label>
                <input type="range" min={50000} max={2000000} step={5000} value={whatIf.amount}
                  onChange={e => setWhatIf(w => ({ ...w, amount: +e.target.value }))} className="w-full" />
              </div>
              <div>
                <label className="text-sm">Tenure: {whatIf.tenureMonths} months</label>
                <input type="range" min={6} max={360} step={6} value={whatIf.tenureMonths}
                  onChange={e => setWhatIf(w => ({ ...w, tenureMonths: +e.target.value }))} className="w-full" />
              </div>
              <div className="p-3 border rounded-xl">
                <div className="text-sm">Projected EMI</div>
                <div className="text-xl font-bold">{currency(whatIfEmi)}</div>
                <div className="text-xs text-gray-500">Scenario: {whatIf.shockScenario}</div>
              </div>
            </div>
            <div className="mt-3 flex gap-3">
              <button className="px-3 py-2 rounded-xl border" onClick={() => applyShock('job_loss')}>Simulate Job Loss</button>
              <button className="px-3 py-2 rounded-xl border" onClick={() => applyShock('income_up')}>Simulate Income Increase</button>
            </div>
          </Section>

          <Section icon={Award} title="Gamified Improvement Plan" subtitle="Complete actions to boost eligibility">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <div className="md:col-span-2">
                <div className="flex items-center gap-4">
                  <div className="w-32 h-4 bg-gray-200 rounded-full overflow-hidden">
                    <div style={{ width: `${gamificationState.progress}%` }} className="h-4 bg-indigo-600" />
                  </div>
                  <div className="text-sm font-medium">Progress: {gamificationState.progress}%</div>
                </div>

                <ul className="mt-3 space-y-2 text-sm">
                  {improvementPlan.map(a => (
                    <li key={a.id} className="flex items-start justify-between">
                      <div>
                        <div className="font-medium">{a.title}</div>
                        <div className="text-xs text-gray-500">{a.desc}</div>
                      </div>
                      <div className="flex gap-2">
                        <button className={`px-3 py-1 rounded-xl ${gamificationState.completed.includes(a.id) ? 'bg-green-600 text-white' : 'bg-indigo-600 text-white'}`} onClick={() => completeAction(a.id)}>
                          {gamificationState.completed.includes(a.id) ? 'Done' : 'Complete'}</button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="text-sm text-gray-600">
                <div className="font-medium">Expected uplift</div>
                <div>{/* rough estimation: sum of impacts as score uplift in UI */}{improvementPlan.reduce((s,a) => s + a.impact, 0)} points (est.)</div>
              </div>
            </div>
          </Section>

        </div>
      </main>

      <footer className="max-w-6xl mx-auto px-4 md:px-6 pb-10 text-xs text-gray-500">
        <p>© {new Date().getFullYear()} SmartLoan+. Prototype only. For production, integrate secure services and compliance checks.</p>
      </footer>
    </div>
  );
}


