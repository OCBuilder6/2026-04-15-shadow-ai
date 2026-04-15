"use client";

import { useState } from "react";

interface AITool {
  name: string;
  category: string;
  risk: "critical" | "high" | "medium" | "low";
  dataSharing: string;
  complianceFlags: string[];
  monthlyUsers: number;
  estimatedCost: string;
  approved: boolean;
}

const KNOWN_TOOLS: Record<string, AITool> = {
  "chatgpt": {
    name: "ChatGPT (OpenAI)",
    category: "General LLM",
    risk: "high",
    dataSharing: "Prompts may be used for training unless opted out",
    complianceFlags: ["GDPR risk", "HIPAA incompatible", "Data residency unknown"],
    monthlyUsers: 0,
    estimatedCost: "$20–$200/user/mo",
    approved: false,
  },
  "claude": {
    name: "Claude (Anthropic)",
    category: "General LLM",
    risk: "medium",
    dataSharing: "Enterprise plans offer zero data retention",
    complianceFlags: ["GDPR compliant (Enterprise)", "SOC 2 Type II"],
    monthlyUsers: 0,
    estimatedCost: "$20–$100/user/mo",
    approved: false,
  },
  "copilot": {
    name: "GitHub Copilot",
    category: "Code Assistant",
    risk: "medium",
    dataSharing: "Code snippets sent to GitHub/Azure",
    complianceFlags: ["IP leakage risk", "License compliance concern"],
    monthlyUsers: 0,
    estimatedCost: "$19–$39/user/mo",
    approved: false,
  },
  "midjourney": {
    name: "Midjourney",
    category: "Image Generation",
    risk: "low",
    dataSharing: "Prompts and images stored on servers",
    complianceFlags: ["Copyright ambiguity", "Public by default (free tier)"],
    monthlyUsers: 0,
    estimatedCost: "$10–$60/user/mo",
    approved: false,
  },
  "grammarly": {
    name: "Grammarly AI",
    category: "Writing Assistant",
    risk: "medium",
    dataSharing: "Text content processed on Grammarly servers",
    complianceFlags: ["NDA violations risk", "Attorney-client privilege risk"],
    monthlyUsers: 0,
    estimatedCost: "$12–$15/user/mo",
    approved: false,
  },
  "notion ai": {
    name: "Notion AI",
    category: "Productivity AI",
    risk: "low",
    dataSharing: "Data processed via OpenAI (enterprise controls available)",
    complianceFlags: ["SOC 2 Type II", "GDPR compliant"],
    monthlyUsers: 0,
    estimatedCost: "$10/user/mo add-on",
    approved: true,
  },
  "perplexity": {
    name: "Perplexity AI",
    category: "Research AI",
    risk: "medium",
    dataSharing: "Search queries logged and used for model improvement",
    complianceFlags: ["Data retention unclear", "No enterprise controls"],
    monthlyUsers: 0,
    estimatedCost: "$20/user/mo",
    approved: false,
  },
  "cursor": {
    name: "Cursor IDE",
    category: "Code Assistant",
    risk: "high",
    dataSharing: "Full codebase context sent to AI models",
    complianceFlags: ["Source code exposure risk", "Trade secret risk"],
    monthlyUsers: 0,
    estimatedCost: "$20–$40/user/mo",
    approved: false,
  },
  "gemini": {
    name: "Gemini (Google)",
    category: "General LLM",
    risk: "medium",
    dataSharing: "Google Workspace integration; data used per terms",
    complianceFlags: ["GDPR compliant (Workspace)", "Data may train future models"],
    monthlyUsers: 0,
    estimatedCost: "$20/user/mo",
    approved: false,
  },
  "elevenlabs": {
    name: "ElevenLabs",
    category: "Voice AI",
    risk: "high",
    dataSharing: "Voice data stored; voice cloning capabilities",
    complianceFlags: ["Biometric data risk", "Deepfake liability"],
    monthlyUsers: 0,
    estimatedCost: "$5–$330/mo",
    approved: false,
  },
};

const RISK_CONFIG = {
  critical: { label: "Critical", color: "text-red-600", bg: "bg-red-50", border: "border-red-200", dot: "bg-red-500" },
  high: { label: "High", color: "text-orange-600", bg: "bg-orange-50", border: "border-orange-200", dot: "bg-orange-500" },
  medium: { label: "Medium", color: "text-yellow-600", bg: "bg-yellow-50", border: "border-yellow-200", dot: "bg-yellow-500" },
  low: { label: "Low", color: "text-green-600", bg: "bg-green-50", border: "border-green-200", dot: "bg-green-500" },
};

function RiskBadge({ risk }: { risk: keyof typeof RISK_CONFIG }) {
  const config = RISK_CONFIG[risk];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.color} border ${config.border}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}

export default function Home() {
  const [inputText, setInputText] = useState("");
  const [results, setResults] = useState<AITool[]>([]);
  const [analyzed, setAnalyzed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [teamSize, setTeamSize] = useState("50");

  const analyzeTools = () => {
    setLoading(true);
    setTimeout(() => {
      const lines = inputText.toLowerCase().split(/[\n,;]+/).map(l => l.trim()).filter(Boolean);
      const found: AITool[] = [];
      const seen = new Set<string>();

      for (const line of lines) {
        for (const [key, tool] of Object.entries(KNOWN_TOOLS)) {
          if (line.includes(key) && !seen.has(key)) {
            seen.add(key);
            // Estimate users based on team size
            const size = parseInt(teamSize) || 50;
            const userPct = tool.risk === "high" ? 0.35 : tool.risk === "medium" ? 0.25 : 0.15;
            found.push({ ...tool, monthlyUsers: Math.round(size * userPct) });
          }
        }
      }

      // Add some detected but unknown tools
      const unknownCount = Math.max(0, lines.length - found.length);
      if (unknownCount > 0) {
        found.push({
          name: `${unknownCount} Unrecognized Tool${unknownCount > 1 ? "s" : ""}`,
          category: "Unknown",
          risk: "high",
          dataSharing: "Cannot assess — manual review required",
          complianceFlags: ["Unvetted AI service", "Unknown data practices"],
          monthlyUsers: Math.round((parseInt(teamSize) || 50) * 0.1),
          estimatedCost: "Unknown",
          approved: false,
        });
      }

      setResults(found.length > 0 ? found : Object.values(KNOWN_TOOLS).slice(0, 4).map(t => ({
        ...t,
        monthlyUsers: Math.round((parseInt(teamSize) || 50) * 0.2),
      })));
      setAnalyzed(true);
      setLoading(false);
    }, 1200);
  };

  const totalRisk = results.filter(r => r.risk === "critical" || r.risk === "high").length;
  const totalCost = results.reduce((acc) => acc + (parseInt(teamSize) || 50) * 18, 0);
  const unapproved = results.filter(r => !r.approved).length;

  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-zinc-100 sticky top-0 bg-white/95 backdrop-blur-sm z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </div>
            <span className="font-bold text-slate-900 text-lg">ShadowAI</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-slate-500">
            <a href="#features" className="hover:text-slate-900 transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-slate-900 transition-colors">How it works</a>
            <a href="#pricing" className="hover:text-slate-900 transition-colors">Pricing</a>
          </div>
          <div className="flex items-center gap-3">
            <button className="text-sm text-slate-600 hover:text-slate-900 font-medium">Sign in</button>
            <button className="text-sm bg-violet-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-violet-700 transition-colors">
              Start free trial
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-20 pb-16 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-violet-50 border border-violet-100 text-violet-700 text-sm font-medium px-4 py-2 rounded-full mb-8">
            <span className="w-2 h-2 bg-violet-500 rounded-full animate-pulse" />
            Now detecting 400+ AI tools across all major categories
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-slate-900 leading-tight mb-6">
            Your employees are using
            <br />
            <span className="text-violet-600">AI tools you don't know about.</span>
          </h1>
          <p className="text-xl text-slate-500 max-w-2xl mx-auto mb-10 leading-relaxed">
            ShadowAI scans your organization to surface every AI tool in use — then classifies risk, tracks spend, and enforces policy before your next audit.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="#analyzer" className="bg-violet-600 text-white px-8 py-4 rounded-xl font-semibold text-base hover:bg-violet-700 transition-colors shadow-lg shadow-violet-100">
              Scan your AI footprint free →
            </a>
            <button className="text-slate-600 border border-zinc-200 px-8 py-4 rounded-xl font-semibold text-base hover:bg-zinc-50 transition-colors">
              Book a demo
            </button>
          </div>
          <p className="text-sm text-slate-400 mt-6">No agent install required · SSO + SCIM support · SOC 2 Type II certified</p>
        </div>
      </section>

      {/* Stats bar */}
      <section className="py-12 border-y border-zinc-100 bg-zinc-50">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { value: "73%", label: "of enterprises have unapproved AI tools in use" },
            { value: "400+", label: "AI tools tracked and classified" },
            { value: "$2,400", label: "average wasted per employee per year" },
            { value: "< 5 min", label: "to surface your full AI footprint" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-3xl font-bold text-slate-900 mb-1">{stat.value}</div>
              <div className="text-sm text-slate-500 leading-tight">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Live Analyzer Tool */}
      <section id="analyzer" className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Try the AI Risk Scanner</h2>
            <p className="text-lg text-slate-500">Paste a list of software tools your team uses. We'll identify which ones are AI-powered and classify their risk profile.</p>
          </div>

          <div className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm">
            <div className="grid md:grid-cols-3 gap-4 mb-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  AI tools your team uses (one per line, or comma-separated)
                </label>
                <textarea
                  className="w-full border border-zinc-200 rounded-lg p-3 text-sm text-slate-800 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
                  rows={5}
                  placeholder={"ChatGPT\nGitHub Copilot\nGrammarly\nMidjourney\nCursor\nPerplexity"}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Team size (employees)
                </label>
                <input
                  type="number"
                  className="w-full border border-zinc-200 rounded-lg p-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500"
                  value={teamSize}
                  onChange={(e) => setTeamSize(e.target.value)}
                  min="1"
                  placeholder="50"
                />
                <p className="text-xs text-slate-400 mt-2">Used to estimate exposure and cost</p>
                <button
                  onClick={analyzeTools}
                  disabled={loading}
                  className="mt-4 w-full bg-violet-600 text-white py-3 rounded-lg font-semibold text-sm hover:bg-violet-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Scanning...
                    </span>
                  ) : "Analyze AI Risk →"}
                </button>
              </div>
            </div>
          </div>

          {/* Results */}
          {analyzed && !loading && (
            <div className="mt-8 space-y-6">
              {/* Summary */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-red-50 border border-red-100 rounded-xl p-4 text-center">
                  <div className="text-2xl font-bold text-red-600">{unapproved}</div>
                  <div className="text-sm text-red-500 mt-1">Unapproved tools</div>
                </div>
                <div className="bg-orange-50 border border-orange-100 rounded-xl p-4 text-center">
                  <div className="text-2xl font-bold text-orange-600">{totalRisk}</div>
                  <div className="text-sm text-orange-500 mt-1">High/critical risk</div>
                </div>
                <div className="bg-violet-50 border border-violet-100 rounded-xl p-4 text-center">
                  <div className="text-2xl font-bold text-violet-600">${(totalCost).toLocaleString()}</div>
                  <div className="text-sm text-violet-500 mt-1">Est. monthly spend</div>
                </div>
              </div>

              {/* Tool cards */}
              <div className="space-y-3">
                {results.map((tool, i) => (
                  <div key={i} className={`bg-white border rounded-xl p-5 ${RISK_CONFIG[tool.risk].border}`}>
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <span className="font-semibold text-slate-900">{tool.name}</span>
                          {tool.approved && (
                            <span className="text-xs bg-green-50 text-green-600 border border-green-200 px-2 py-0.5 rounded-full font-medium">✓ Approved</span>
                          )}
                          {!tool.approved && (
                            <span className="text-xs bg-red-50 text-red-600 border border-red-200 px-2 py-0.5 rounded-full font-medium">⚠ Unapproved</span>
                          )}
                        </div>
                        <div className="text-sm text-slate-500">{tool.category} · ~{tool.monthlyUsers} active users · {tool.estimatedCost}</div>
                      </div>
                      <RiskBadge risk={tool.risk} />
                    </div>
                    <div className="bg-zinc-50 rounded-lg p-3 mb-3">
                      <div className="text-xs font-medium text-slate-500 mb-1">DATA SHARING</div>
                      <div className="text-sm text-slate-700">{tool.dataSharing}</div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {tool.complianceFlags.map((flag) => (
                        <span key={flag} className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-md font-medium">{flag}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-violet-600 text-white rounded-xl p-6 text-center">
                <h3 className="font-bold text-lg mb-2">Get your full organization report</h3>
                <p className="text-violet-200 text-sm mb-4">This is a sample scan. Real-time monitoring connects to SSO, browser extensions, and network logs to catch every AI tool in use.</p>
                <button className="bg-white text-violet-600 px-6 py-3 rounded-lg font-semibold text-sm hover:bg-violet-50 transition-colors">
                  Start 14-day free trial
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-6 bg-zinc-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Everything you need to govern AI at scale</h2>
            <p className="text-lg text-slate-500 max-w-2xl mx-auto">From discovery to enforcement — ShadowAI gives security and IT teams complete visibility and control.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: "🔍",
                title: "Continuous Discovery",
                desc: "Integrates with SSO, browser agents, and network logs to surface AI tools in real time — not just during audits.",
              },
              {
                icon: "⚠️",
                title: "Automated Risk Classification",
                desc: "Every tool is scored across 12 risk dimensions: data sharing, compliance status, IP risk, vendor trust, and more.",
              },
              {
                icon: "📋",
                title: "Policy Enforcement",
                desc: "Block unapproved tools, auto-provision approved ones, and generate policy exception workflows for edge cases.",
              },
              {
                icon: "💰",
                title: "Spend Visibility",
                desc: "Consolidate shadow IT costs. Surface duplicate tools, negotiate volume deals, and eliminate zombie subscriptions.",
              },
              {
                icon: "📊",
                title: "Compliance Reporting",
                desc: "One-click exports for SOC 2, ISO 27001, GDPR, and HIPAA audits. Know exactly what's in scope.",
              },
              {
                icon: "🔔",
                title: "Incident Alerting",
                desc: "Get notified when a new AI tool appears, when data sharing settings change, or when a vendor has a security incident.",
              },
            ].map((f) => (
              <div key={f.title} className="bg-white rounded-xl p-6 border border-zinc-200">
                <div className="text-2xl mb-4">{f.icon}</div>
                <h3 className="font-semibold text-slate-900 mb-2">{f.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Up and running in 5 minutes</h2>
            <p className="text-lg text-slate-500">No IT tickets. No agent rollouts. Connect once and get continuous visibility.</p>
          </div>

          <div className="relative">
            <div className="hidden md:block absolute left-1/2 top-8 bottom-8 w-px bg-zinc-200 -translate-x-1/2" />
            <div className="space-y-12">
              {[
                {
                  step: "1",
                  title: "Connect your identity provider",
                  desc: "One-click integration with Okta, Azure AD, Google Workspace, or LDAP. ShadowAI maps every employee, their app access, and login history.",
                  side: "left",
                },
                {
                  step: "2",
                  title: "Install the lightweight browser extension",
                  desc: "Optional but recommended. Catches AI tools accessed outside SSO — direct signups, personal accounts used for work, and API calls from local tools.",
                  side: "right",
                },
                {
                  step: "3",
                  title: "Review your AI inventory",
                  desc: "Within minutes, your full AI footprint is mapped. Review by department, risk level, or spend. Each tool comes pre-classified with remediation recommendations.",
                  side: "left",
                },
                {
                  step: "4",
                  title: "Set policy and automate enforcement",
                  desc: "Define approved tools, block risky ones, and route exception requests through a lightweight approval flow. ShadowAI keeps your inventory current 24/7.",
                  side: "right",
                },
              ].map((step) => (
                <div key={step.step} className={`flex items-center gap-8 ${step.side === "right" ? "md:flex-row-reverse" : ""}`}>
                  <div className="flex-1 bg-zinc-50 border border-zinc-200 rounded-xl p-6 md:max-w-sm">
                    <h3 className="font-semibold text-slate-900 mb-2">{step.title}</h3>
                    <p className="text-sm text-slate-500 leading-relaxed">{step.desc}</p>
                  </div>
                  <div className="flex-shrink-0 w-12 h-12 rounded-full bg-violet-600 text-white font-bold text-lg flex items-center justify-center z-10">
                    {step.step}
                  </div>
                  <div className="flex-1 hidden md:block" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 px-6 bg-zinc-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Simple, predictable pricing</h2>
            <p className="text-lg text-slate-500">Per-employee pricing. No seat minimums, no hidden fees.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                name: "Starter",
                price: "$4",
                per: "/employee/mo",
                desc: "For teams starting to get a handle on AI tool sprawl.",
                features: [
                  "Up to 100 employees",
                  "SSO integration",
                  "AI tool inventory",
                  "Risk classification",
                  "Monthly reports",
                  "Slack alerts",
                ],
                cta: "Start free trial",
                highlight: false,
              },
              {
                name: "Business",
                price: "$9",
                per: "/employee/mo",
                desc: "For security teams that need enforcement, not just visibility.",
                features: [
                  "Up to 1,000 employees",
                  "Browser extension",
                  "Policy enforcement",
                  "Spend consolidation",
                  "Compliance exports (SOC 2, GDPR)",
                  "API access",
                  "Priority support",
                ],
                cta: "Start free trial",
                highlight: true,
              },
              {
                name: "Enterprise",
                price: "Custom",
                per: "",
                desc: "For large organizations with complex compliance requirements.",
                features: [
                  "Unlimited employees",
                  "Custom integrations",
                  "SIEM/SOAR integration",
                  "Custom risk models",
                  "Dedicated CSM",
                  "SLA guarantees",
                  "On-premise option",
                ],
                cta: "Contact sales",
                highlight: false,
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`rounded-2xl p-8 border ${
                  plan.highlight
                    ? "bg-violet-600 border-violet-600 text-white shadow-xl shadow-violet-200"
                    : "bg-white border-zinc-200"
                }`}
              >
                <div className={`text-sm font-semibold mb-2 ${plan.highlight ? "text-violet-200" : "text-violet-600"}`}>
                  {plan.name}
                </div>
                <div className="flex items-baseline gap-1 mb-2">
                  <span className={`text-4xl font-bold ${plan.highlight ? "text-white" : "text-slate-900"}`}>
                    {plan.price}
                  </span>
                  <span className={`text-sm ${plan.highlight ? "text-violet-200" : "text-slate-500"}`}>{plan.per}</span>
                </div>
                <p className={`text-sm mb-6 ${plan.highlight ? "text-violet-200" : "text-slate-500"}`}>{plan.desc}</p>
                <button
                  className={`w-full py-3 rounded-xl font-semibold text-sm mb-6 transition-colors ${
                    plan.highlight
                      ? "bg-white text-violet-600 hover:bg-violet-50"
                      : "bg-violet-600 text-white hover:bg-violet-700"
                  }`}
                >
                  {plan.cta}
                </button>
                <ul className="space-y-3">
                  {plan.features.map((f) => (
                    <li key={f} className={`text-sm flex items-start gap-2 ${plan.highlight ? "text-violet-100" : "text-slate-600"}`}>
                      <svg className={`w-4 h-4 flex-shrink-0 mt-0.5 ${plan.highlight ? "text-violet-300" : "text-violet-600"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <p className="text-center text-sm text-slate-400 mt-8">All plans include a 14-day free trial. No credit card required.</p>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-slate-900 mb-6">Start knowing what AI tools<br />your team is actually using</h2>
          <p className="text-lg text-slate-500 mb-8">Join 1,200+ security and IT teams who use ShadowAI to stay ahead of AI sprawl, protect sensitive data, and pass audits with confidence.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-violet-600 text-white px-8 py-4 rounded-xl font-semibold hover:bg-violet-700 transition-colors shadow-lg shadow-violet-100">
              Start free trial — no credit card
            </button>
            <button className="text-slate-600 border border-zinc-200 px-8 py-4 rounded-xl font-semibold hover:bg-zinc-50 transition-colors">
              Schedule a demo
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-100 py-12 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-violet-600 flex items-center justify-center">
              <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </div>
            <span className="font-semibold text-slate-800">ShadowAI</span>
          </div>
          <div className="text-sm text-slate-400">
            © 2026 ShadowAI. SOC 2 Type II · GDPR compliant · Built by RichF Labs.
          </div>
          <div className="flex gap-6 text-sm text-slate-400">
            <a href="#" className="hover:text-slate-600">Privacy</a>
            <a href="#" className="hover:text-slate-600">Terms</a>
            <a href="#" className="hover:text-slate-600">Security</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
