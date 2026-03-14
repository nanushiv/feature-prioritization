import { useState, useEffect, useCallback } from "react";
import React from "react";
import PropTypes from "prop-types";

class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { hasError: false, error: null }; }
  static getDerivedStateFromError(error) { return { hasError: true, error }; }
  componentDidCatch(error, info) { console.error("ErrorBoundary:", error, info); }
  render() {
    if (this.state.hasError) return (
      <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", background:"#FEF2F2" }}>
        <div style={{ textAlign:"center", padding:"40px 24px", maxWidth:480 }}>
          <div style={{ fontSize:40, marginBottom:16 }}>⚠️</div>
          <h2 style={{ fontSize:20, fontWeight:700, color:"#DC2626", marginBottom:8 }}>Something went wrong</h2>
          <p style={{ fontSize:14, color:"#6B7280", marginBottom:20 }}>{this.state.error?.message || "An unexpected error occurred."}</p>
          <button onClick={() => this.setState({ hasError:false, error:null })}
            style={{ padding:"10px 24px", borderRadius:10, border:"none", background:"#4F46E5", color:"white", fontSize:14, fontWeight:600, cursor:"pointer" }}>
            Try Again
          </button>
        </div>
      </div>
    );
    return this.props.children;
  }
}
ErrorBoundary.propTypes = { children: PropTypes.node.isRequired };

function useWindowWidth() {
  const [w, setW] = useState(typeof window !== "undefined" ? window.innerWidth : 1200);
  useEffect(() => {
    const fn = () => setW(window.innerWidth);
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);
  return w;
}

const C = {
  page:         "#F5F7FA",
  card:         "#FFFFFF",
  nav:          "#0F172A",
  border:       "#E4E8F0",
  text:         "#0F172A",
  textSub:      "#475569",
  textMuted:    "#94A3B8",
  indigo:       "#4F46E5",
  indigoBg:     "#EEF2FF",
  indigoBorder: "#C7D2FE",
  teal:         "#0D9488",
  tealBg:       "#F0FDFA",
  tealBorder:   "#99F6E4",
  green:        "#059669",
  greenBg:      "#ECFDF5",
  greenBorder:  "#A7F3D0",
  amber:        "#D97706",
  amberBg:      "#FFFBEB",
  amberBorder:  "#FDE68A",
  red:          "#DC2626",
  redBg:        "#FEF2F2",
  redBorder:    "#FECACA",
  purple:       "#7C3AED",
  purpleBg:     "#F5F3FF",
  purpleBorder: "#DDD6FE",
};

// ─── API KEY — replace with yours from console.anthropic.com ───
const CLAUDE_KEY = import.meta.env.VITE_CLAUDE_API_KEY;
const SYSTEM = `You are a world-class Senior Product Manager. Score and prioritise a feature backlog using RICE and WSJF frameworks.

CRITICAL: Return ONLY raw JSON — no markdown, no backticks, no explanation. Start with { and end with }.

Required schema:
{
  "features": [
    {
      "name": "Feature name",
      "category": "Growth",
      "reach": 8,
      "impact": 3,
      "confidence": 80,
      "effort": 3,
      "riceScore": 64,
      "userBusinessValue": 9,
      "timeCriticality": 7,
      "riskReduction": 4,
      "jobSize": 3,
      "wsjfScore": 6.7,
      "priority": "P1",
      "sprintEstimate": "Sprint 1",
      "strategicAlignment": "High",
      "recommendation": "Ship immediately — highest RICE in backlog. Directly drives activation.",
      "risks": "Requires ML infrastructure. 3-week spike needed before sprint."
    }
  ],
  "summary": {
    "topFeature": "Feature name",
    "quickWin": "Feature name",
    "bigBet": "Feature name",
    "pmInsight": "One paragraph strategic insight about this backlog."
  }
}

Scoring rules:
- RICE = (Reach × Impact × Confidence%) / Effort. Reach: 1-10 (users/week). Impact: 0.25/0.5/1/2/3. Confidence: 20-100%. Effort: person-weeks.
- WSJF = (UserBusinessValue + TimeCriticality + RiskReduction) / JobSize. All 1-10.
- Priority: P1 = RICE>40 AND WSJF>5.5. P2 = RICE 15-40 OR WSJF 3.5-5.5. P3 = rest.
- category must be one of: Growth, Retention, Revenue, Infrastructure, UX, Compliance
- sprintEstimate: "Sprint 1", "Sprint 2", "Sprint 3", or "Backlog"
- strategicAlignment: "High", "Medium", or "Low"
- quickWin = high impact, low effort. bigBet = high WSJF, high effort.`;

const EXAMPLES = [
  {
    label: "🚀 SaaS Product",
    value: [
      "1. Add AI-powered search across all user documents",
      "2. Build mobile app for iOS and Android",
      "3. SSO / SAML authentication for enterprise customers",
      "4. In-app onboarding checklist for new users",
      "5. Bulk CSV export of user data",
      "6. Real-time collaboration (like Google Docs)",
      "7. Zapier integration for workflow automation",
      "8. Dark mode UI theme"
    ].join("\n"),
  },
  {
    label: "🛒 E-commerce",
    value: [
      "1. One-click checkout with saved payment methods",
      "2. AI product recommendations on homepage",
      "3. Loyalty points and rewards program",
      "4. Abandoned cart email automation",
      "5. Live chat customer support widget",
      "6. Multi-currency and international shipping",
      "7. Advanced product filtering and search",
      "8. Seller analytics dashboard"
    ].join("\n"),
  },
  {
    label: "📱 Mobile App",
    value: [
      "1. Push notifications for key user actions",
      "2. Offline mode for core features",
      "3. Social login (Google, Apple, Facebook)",
      "4. In-app referral and invite system",
      "5. Biometric authentication (Face ID, fingerprint)",
      "6. Performance optimisation and faster load times",
      "7. Widget support for iOS home screen",
      "8. AR product preview feature"
    ].join("\n"),
  },
  {
    label: "🏦 FinTech",
    value: [
      "1. AI-powered fraud detection with real-time alerts",
      "2. UPI and international payments in a single wallet",
      "3. Spend analytics dashboard with category breakdown",
      "4. Credit score monitoring with improvement tips",
      "5. Instant KYC using Aadhaar and PAN API",
      "6. Fixed deposit and mutual fund investment inside app",
      "7. Co-branded credit card management portal",
      "8. WhatsApp-based banking bot for balance and transfers"
    ].join("\n"),
  },
  {
    label: "🤖 AI Platform",
    value: [
      "1. Multi-model AI playground (GPT-4o, Claude, Gemini)",
      "2. Prompt version control and team collaboration",
      "3. AI agent builder with no-code automation",
      "4. Fine-tuning interface for custom LLM training",
      "5. RAG pipeline builder with PDF and URL connectors",
      "6. AI usage analytics — cost per team, tokens, ROI",
      "7. Guardrails and content moderation for enterprise",
      "8. Voice-to-action AI copilot across the product"
    ].join("\n"),
  },
];

function parseFeatureCSV(text) {
  const lines = text.trim().split("\n").filter(Boolean);
  if (lines.length < 2) return null;
  const headers = lines[0].split(",").map(h => h.trim().toLowerCase().replace(/[^a-z0-9]/g, ""));
  const featureCol = headers.indexOf("feature") !== -1 ? headers.indexOf("feature")
    : headers.indexOf("name") !== -1 ? headers.indexOf("name")
    : headers.indexOf("description") !== -1 ? headers.indexOf("description")
    : 0;
  const isHeaderRow = isNaN(Number(lines[0].split(",")[0])) && lines[0].split(",").length > 1;
  const dataLines = isHeaderRow ? lines.slice(1) : lines;
  return dataLines
    .map((line, i) => {
      const cols = line.split(",").map(v => v.trim().replace(/^"|"$/g, ""));
      const text = cols[featureCol] || cols[0] || "";
      return text ? `${i + 1}. ${text}` : null;
    })
    .filter(Boolean)
    .join("\n");
}

function extractJSON(raw) {
  if (!raw?.trim()) return null;
  let s = raw.replace(/```json\s*/gi, "").replace(/```\s*/gi, "").trim();
  const start = s.indexOf("{"), end = s.lastIndexOf("}");
  if (start !== -1 && end > start) s = s.slice(start, end + 1);
  try { return JSON.parse(s); } catch {}
  try {
    let fix = s;
    const ob = (fix.match(/\{/g) || []).length, cb = (fix.match(/\}/g) || []).length;
    const oa = (fix.match(/\[/g) || []).length, ca = (fix.match(/\]/g) || []).length;
    for (let i = 0; i < oa - ca; i++) fix += "]";
    for (let i = 0; i < ob - cb; i++) fix += "}";
    return JSON.parse(fix);
  } catch {}
  return null;
}

function exportCSV(features) {
  const headers = ["Rank","Feature","Category","Priority","RICE","Reach","Impact","Confidence","Effort","WSJF","UserValue","TimeCriticality","RiskReduction","JobSize","Sprint","Alignment","Recommendation","Risks"];
  const rows = features.map((f, i) => [
    i + 1, `"${f.name}"`, f.category, f.priority,
    f.riceScore, f.reach, f.impact, f.confidence + "%", f.effort,
    f.wsjfScore, f.userBusinessValue, f.timeCriticality, f.riskReduction, f.jobSize,
    f.sprintEstimate, f.strategicAlignment,
    `"${(f.recommendation || "").replace(/"/g, '""')}"`,
    `"${(f.risks || "").replace(/"/g, '""')}"`,
  ]);
  const csv = [headers, ...rows].map(r => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "feature_priorities.csv"; a.click();
  URL.revokeObjectURL(url);
}

function priorityStyle(p) {
  if (p === "P1") return { text: C.teal,   bg: C.tealBg,   border: C.tealBorder };
  if (p === "P2") return { text: C.amber,  bg: C.amberBg,  border: C.amberBorder };
  return                  { text: C.red,   bg: C.redBg,    border: C.redBorder };
}

function categoryStyle(cat) {
  const map = {
    Growth:         { text: "#0891B2", bg: "#ECFEFF" },
    Retention:      { text: "#7C3AED", bg: "#F5F3FF" },
    Revenue:        { text: "#059669", bg: "#ECFDF5" },
    Infrastructure: { text: "#475569", bg: "#F1F5F9" },
    UX:             { text: "#DB2777", bg: "#FDF2F8" },
    Compliance:     { text: "#D97706", bg: "#FFFBEB" },
  };
  return map[cat] || { text: C.textMuted, bg: "#F8FAFC" };
}

// ─── SUB-COMPONENTS ───

function ScoreMeter({ value, max, color, label }) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
        <span style={{ fontSize: 10.5, color: C.textMuted, fontWeight: 600, letterSpacing: "0.04em" }}>{label}</span>
        <span style={{ fontSize: 11, fontWeight: 700, color }}>
          {typeof value === "number" ? (value % 1 === 0 ? value : value.toFixed(1)) : value}
        </span>
      </div>
      <div style={{ height: 5, background: C.border, borderRadius: 99, overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 99, transition: "width 1s ease" }} />
      </div>
    </div>
  );
}
ScoreMeter.propTypes = { value: PropTypes.number.isRequired, max: PropTypes.number.isRequired, color: PropTypes.string.isRequired, label: PropTypes.string.isRequired };

function MetricCard({ label, value, sub, color, icon }) {
  return (
    <div style={{ background: C.card, borderRadius: 12, padding: "16px 18px", border: `1.5px solid ${C.border}`, boxShadow: "0 1px 3px rgba(15,23,42,0.05)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: C.textMuted, letterSpacing: "0.05em", textTransform: "uppercase" }}>{label}</span>
        <span style={{ fontSize: 17 }}>{icon}</span>
      </div>
      <div style={{ fontSize: 24, fontWeight: 800, color: color || C.text, letterSpacing: "-0.02em", marginBottom: 3 }}>{value}</div>
      {sub && <div style={{ fontSize: 11.5, color: C.textMuted }}>{sub}</div>}
    </div>
  );
}
MetricCard.propTypes = {
  label: PropTypes.string.isRequired, value: PropTypes.string.isRequired,
  sub: PropTypes.string, color: PropTypes.string, icon: PropTypes.string.isRequired,
};

function RiceVsWsjfChart({ features }) {
  if (!features?.length) return null;
  const maxRice = Math.max(...features.map(f => f.riceScore), 1);
  const maxWsjf = Math.max(...features.map(f => f.wsjfScore), 1);
  const sorted = [...features].sort((a, b) => b.riceScore - a.riceScore);
  return (
    <div style={{ background: C.card, border: `1.5px solid ${C.border}`, borderRadius: 14, padding: "18px 20px", boxShadow: "0 1px 4px rgba(15,23,42,0.05)" }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: C.textMuted, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 14 }}>RICE vs WSJF Comparison</div>
      {sorted.map(f => (
        <div key={f.name} style={{ marginBottom: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: C.text }}>{f.name}</span>
            <span style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 11 }}>
              <span style={{ color: C.indigo, fontWeight: 700 }}>RICE {f.riceScore}</span>
              <span style={{ color: C.teal, fontWeight: 700 }}>WSJF {typeof f.wsjfScore === "number" ? f.wsjfScore.toFixed(1) : f.wsjfScore}</span>
            </span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
            <div style={{ height: 6, background: C.border, borderRadius: 99, overflow: "hidden" }}>
              <div style={{ width: `${(f.riceScore / maxRice) * 100}%`, height: "100%", background: C.indigo, borderRadius: 99, transition: "width 1.2s ease" }} />
            </div>
            <div style={{ height: 6, background: C.border, borderRadius: 99, overflow: "hidden" }}>
              <div style={{ width: `${(f.wsjfScore / maxWsjf) * 100}%`, height: "100%", background: C.teal, borderRadius: 99, transition: "width 1.2s ease" }} />
            </div>
          </div>
        </div>
      ))}
      <div style={{ display: "flex", gap: 16, marginTop: 10 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: C.textMuted }}>
          <span style={{ width: 10, height: 10, borderRadius: 2, background: C.indigo, display: "inline-block" }} /> RICE Score
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: C.textMuted }}>
          <span style={{ width: 10, height: 10, borderRadius: 2, background: C.teal, display: "inline-block" }} /> WSJF Score
        </span>
      </div>
    </div>
  );
}

function FeatureCard({ feature, rank, expanded, onToggle }) {
  const ps = priorityStyle(feature.priority);
  const cs = categoryStyle(feature.category);
  const riceColor = feature.riceScore >= 40 ? C.teal : feature.riceScore >= 15 ? C.amber : C.red;
  const wsjfColor = feature.wsjfScore >= 5.5 ? C.teal : feature.wsjfScore >= 3.5 ? C.amber : C.red;
  return (
    <div
      onClick={() => onToggle(feature.name)}
      style={{
        background: C.card, borderRadius: 14, padding: "18px 20px", marginBottom: 10,
        border: `1.5px solid ${expanded ? C.indigoBorder : C.border}`,
        boxShadow: expanded ? `0 0 0 3px ${C.indigoBg}` : "0 1px 4px rgba(15,23,42,0.05)",
        cursor: "pointer", transition: "all 0.15s",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10, flexShrink: 0,
          background: rank <= 3 ? C.tealBg : C.indigoBg,
          border: `1.5px solid ${rank <= 3 ? C.tealBorder : C.indigoBorder}`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 14, fontWeight: 800, color: rank <= 3 ? C.teal : C.indigo,
        }}>{rank}</div>

        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
            <span style={{ fontSize: 15, fontWeight: 700, color: C.text }}>{feature.name}</span>
            <span style={{ padding: "2px 9px", borderRadius: 100, fontSize: 11, fontWeight: 700, background: ps.bg, color: ps.text, border: `1px solid ${ps.border}` }}>{feature.priority}</span>
            <span style={{ padding: "2px 8px", borderRadius: 6, fontSize: 11, fontWeight: 600, background: cs.bg, color: cs.text }}>{feature.category}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: riceColor, letterSpacing: "-0.02em" }}>{feature.riceScore}</div>
              <div style={{ fontSize: 10, color: C.textMuted, fontWeight: 600 }}>RICE</div>
            </div>
            <div style={{ width: 1, height: 32, background: C.border }} />
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: wsjfColor, letterSpacing: "-0.02em" }}>
                {typeof feature.wsjfScore === "number" ? feature.wsjfScore.toFixed(1) : feature.wsjfScore}
              </div>
              <div style={{ fontSize: 10, color: C.textMuted, fontWeight: 600 }}>WSJF</div>
            </div>
            <div style={{ width: 1, height: 32, background: C.border }} />
            <div style={{ fontSize: 12, color: C.textSub }}>{feature.sprintEstimate}</div>
            <div style={{ fontSize: 12, color: C.textSub }}>{feature.strategicAlignment} alignment</div>
          </div>
        </div>
        <span style={{ fontSize: 14, color: C.textMuted, marginTop: 4 }}>{expanded ? "▲" : "▼"}</span>
      </div>

      {expanded && (
        <div style={{ marginTop: 16, paddingTop: 16, borderTop: `1px solid ${C.border}` }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
            {/* RICE Breakdown */}
            <div style={{ background: C.indigoBg, border: `1px solid ${C.indigoBorder}`, borderRadius: 10, padding: "14px 16px" }}>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: C.indigo, letterSpacing: "0.06em", marginBottom: 12 }}>📐 RICE BREAKDOWN</div>
              <ScoreMeter label="Reach (users/week)" value={feature.reach} max={10} color={C.indigo} />
              <ScoreMeter label="Impact (0.25–3)" value={feature.impact} max={3} color={C.indigo} />
              <ScoreMeter label="Confidence %" value={feature.confidence} max={100} color={C.indigo} />
              <ScoreMeter label="Effort (person-weeks)" value={feature.effort} max={20} color={C.red} />
              <div style={{ marginTop: 10, padding: "8px 10px", background: "white", borderRadius: 8, fontSize: 12 }}>
                <span style={{ color: C.textMuted, fontWeight: 600 }}>RICE = (R×I×C)/E = </span>
                <span style={{ fontWeight: 800, color: C.indigo }}>{feature.riceScore}</span>
              </div>
            </div>

            {/* WSJF Breakdown */}
            <div style={{ background: C.tealBg, border: `1px solid ${C.tealBorder}`, borderRadius: 10, padding: "14px 16px" }}>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: C.teal, letterSpacing: "0.06em", marginBottom: 12 }}>⚖️ WSJF BREAKDOWN</div>
              <ScoreMeter label="User Business Value" value={feature.userBusinessValue} max={10} color={C.teal} />
              <ScoreMeter label="Time Criticality" value={feature.timeCriticality} max={10} color={C.teal} />
              <ScoreMeter label="Risk Reduction" value={feature.riskReduction} max={10} color={C.teal} />
              <ScoreMeter label="Job Size" value={feature.jobSize} max={10} color={C.amber} />
              <div style={{ marginTop: 10, padding: "8px 10px", background: "white", borderRadius: 8, fontSize: 12 }}>
                <span style={{ color: C.textMuted, fontWeight: 600 }}>WSJF = (V+T+R)/J = </span>
                <span style={{ fontWeight: 800, color: C.teal }}>
                  {typeof feature.wsjfScore === "number" ? feature.wsjfScore.toFixed(1) : feature.wsjfScore}
                </span>
              </div>
            </div>

            {/* PM Recommendation */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ background: C.greenBg, border: `1px solid ${C.greenBorder}`, borderRadius: 10, padding: "14px 16px", flex: 1 }}>
                <div style={{ fontSize: 10.5, fontWeight: 700, color: C.green, letterSpacing: "0.06em", marginBottom: 8 }}>🎯 PM RECOMMENDATION</div>
                <p style={{ fontSize: 12.5, color: C.text, lineHeight: 1.65, margin: 0 }}>{feature.recommendation}</p>
              </div>
              <div style={{ background: C.redBg, border: `1px solid ${C.redBorder}`, borderRadius: 10, padding: "14px 16px", flex: 1 }}>
                <div style={{ fontSize: 10.5, fontWeight: 700, color: C.red, letterSpacing: "0.06em", marginBottom: 8 }}>⚠️ RISKS</div>
                <p style={{ fontSize: 12.5, color: C.text, lineHeight: 1.65, margin: 0 }}>{feature.risks}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
FeatureCard.propTypes = {
  feature: PropTypes.object.isRequired, rank: PropTypes.number.isRequired,
  expanded: PropTypes.bool.isRequired, onToggle: PropTypes.func.isRequired,
};

function ShimmerCard({ i }) {
  return (
    <div style={{ background: C.card, border: `1.5px solid ${C.border}`, borderRadius: 14, padding: "18px 20px", marginBottom: 10 }}>
      {[["60%", 14], ["40%", 11], ["80%", 11], ["55%", 11]].map(([w, h], j) => (
        <div key={j} style={{ height: h, width: w, borderRadius: 6, marginBottom: j < 3 ? 8 : 0,
          background: "linear-gradient(90deg,#E8ECF2 0%,#F4F6FB 50%,#E8ECF2 100%)",
          backgroundSize: "200% 100%", animation: `shimmer 1.4s ${j * 0.08 + i * 0.1}s infinite` }} />
      ))}
    </div>
  );
}

// ─── MAIN APP ───
export default function App() {
  const windowW  = useWindowWidth();
  const isMobile = windowW < 640;
  const isTablet = windowW < 1024;

  const [input,    setInput]    = useState("");
  const [phase,    setPhase]    = useState("idle");
  const [features, setFeatures] = useState([]);
  const [summary,  setSummary]  = useState(null);
  const [error,    setError]    = useState("");
  const [expanded, setExpanded] = useState(null);
  const [sortMode, setSortMode] = useState("rice");
  const [catFilter,setCatFilter]= useState("All");
  const [exported, setExported] = useState(false);

  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") analyse();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [input, phase]);

  const toggleExpand = useCallback(name => setExpanded(p => p === name ? null : name), []);

  const sorted = [...features]
    .filter(f => catFilter === "All" || f.category === catFilter)
    .sort((a, b) => {
      if (sortMode === "rice")     return b.riceScore - a.riceScore;
      if (sortMode === "wsjf")     return b.wsjfScore - a.wsjfScore;
      if (sortMode === "priority") return a.priority.localeCompare(b.priority);
      return 0;
    });

  const categories = ["All", ...Array.from(new Set(features.map(f => f.category)))];

  async function analyse() {
    if (!input.trim() || phase === "loading") return;
    setPhase("loading"); setFeatures([]); setSummary(null); setError(""); setExpanded(null);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": CLAUDE_KEY,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 3000,
          system: SYSTEM,
          messages: [{ role: "user", content: `Score and prioritise this feature backlog:\n\n${input.trim()}` }],
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error("Claude Error: " + data.error.message);
      const raw    = data?.content?.find(b => b.type === "text")?.text ?? "";
      const parsed = extractJSON(raw);
      if (!parsed?.features?.length) throw new Error("Could not parse AI response. Please retry.");
      setFeatures(parsed.features);
      setSummary(parsed.summary || null);
      setPhase("done");
      setTimeout(() => document.getElementById("feature-results")?.scrollIntoView({ behavior: "smooth", block: "start" }), 300);
    } catch (e) {
      setError(e.message || "Unexpected error."); setPhase("error");
    }
  }

  function handleExport() { exportCSV(features); setExported(true); setTimeout(() => setExported(false), 2500); }

  function handleCSVImport(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const parsed = parseFeatureCSV(ev.target.result);
      if (parsed) setInput(parsed);
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  const p1 = features.filter(f => f.priority === "P1");
  const p2 = features.filter(f => f.priority === "P2");
  const p3 = features.filter(f => f.priority === "P3");
  const avgRice = features.length ? Math.round(features.reduce((s, f) => s + f.riceScore, 0) / features.length) : null;

  return (
    <ErrorBoundary>
      <div style={{ minHeight: "100vh", background: C.page, fontFamily: "'Inter', system-ui, sans-serif" }}>
        <style>{`
          @keyframes shimmer { from { background-position: 200% 0 } to { background-position: -200% 0 } }
          @keyframes fadeUp  { from { opacity:0; transform:translateY(10px) } to { opacity:1; transform:translateY(0) } }
          @keyframes spin    { to { transform: rotate(360deg) } }
          button:focus { outline: 2px solid #4F46E5; outline-offset: 2px; }
          button:focus:not(:focus-visible) { outline: none; }
          @media (max-width: 640px) { .expand-grid { grid-template-columns: 1fr !important; } }
        `}</style>

        {/* NAV */}
        <nav style={{ background: C.nav, height: 56, padding: "0 28px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 100 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: "linear-gradient(135deg,#4F46E5,#7C3AED)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>🎯</div>
            <span style={{ fontSize: 15, fontWeight: 700, color: "#F8FAFC" }}>FeatureIQ</span>
            <span style={{ fontSize: 12, color: "#475569", marginLeft: 4 }}>RICE × WSJF Prioritisation</span>
          </div>
          {phase === "done" && (
            <div style={{ display: "flex", gap: 6 }}>
              {[["rice", "RICE"], ["wsjf", "WSJF"], ["priority", "Priority"]].map(([k, label]) => (
                <button key={k} onClick={() => setSortMode(k)} style={{
                  padding: "5px 12px", borderRadius: 100, fontSize: 12, fontWeight: 600,
                  border: sortMode === k ? "none" : "1px solid rgba(255,255,255,0.1)",
                  background: sortMode === k ? C.indigo : "transparent",
                  color: sortMode === k ? "white" : "#64748B", cursor: "pointer", transition: "all 0.15s",
                }}>Sort by: {label}</button>
              ))}
            </div>
          )}
        </nav>

        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 24px" }}>

          {/* INPUT SECTION */}
          <div style={{ background: C.card, borderRadius: 18, padding: "28px 32px", border: `1.5px solid ${C.border}`, boxShadow: "0 2px 12px rgba(15,23,42,0.06)", marginBottom: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexWrap: "wrap", gap: 10 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: C.textMuted, letterSpacing: "0.06em", textTransform: "uppercase" }}>
                📋 Feature Requests
              </label>
              <label title="Import features from CSV" style={{
                padding: "7px 14px", borderRadius: 8, fontSize: 12, fontWeight: 600,
                border: `1px solid ${C.border}`, background: C.page, color: C.textSub,
                cursor: "pointer", display: "flex", alignItems: "center", gap: 7,
              }}>
                📂 Import CSV
                <input type="file" accept=".csv" onChange={handleCSVImport} style={{ display: "none" }} />
              </label>
            </div>

            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder={"Enter your features, one per line:\n1. AI-powered search across all documents\n2. Mobile app for iOS and Android\n3. SSO / SAML for enterprise customers\n..."}
              style={{
                width: "100%", minHeight: 180, padding: "14px 16px", borderRadius: 12, fontSize: 13.5,
                border: `1.5px solid ${C.border}`, background: "#FAFBFD", color: C.text,
                resize: "vertical", lineHeight: 1.6, fontFamily: "inherit",
                transition: "border-color 0.2s", outline: "none",
              }}
            />

            {/* Examples */}
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12, marginBottom: 16 }}>
              <span style={{ fontSize: 11.5, color: C.textMuted, marginRight: 2, paddingTop: 6 }}>Try:</span>
              {EXAMPLES.map(ex => (
                <button key={ex.label} onClick={() => setInput(ex.value)} style={{
                  padding: "5px 13px", borderRadius: 100, fontSize: 12, fontWeight: 600,
                  border: `1.5px solid ${C.border}`, background: "white", color: C.textSub,
                  cursor: "pointer", transition: "all 0.15s",
                }}>{ex.label}</button>
              ))}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 12, color: C.textMuted }}>
                {input.trim() ? `${input.trim().split("\n").filter(l => l.trim()).length} features detected` : "No features entered yet"}
              </span>
              <div style={{ display: "flex", gap: 10 }}>
                {phase === "done" && (
                  <button onClick={() => { setPhase("idle"); setFeatures([]); setSummary(null); setInput(""); }} style={{
                    padding: "11px 20px", borderRadius: 10, fontSize: 13, fontWeight: 600,
                    border: `1.5px solid ${C.border}`, background: "white", color: C.red, cursor: "pointer",
                  }}>↺ Reset</button>
                )}
                <button
                  aria-label="Analyse features with Claude AI"
                  onClick={analyse}
                  disabled={!input.trim() || phase === "loading"}
                  style={{
                    display: "flex", alignItems: "center", gap: 9,
                    padding: "11px 26px", borderRadius: 10, fontSize: 14, fontWeight: 700,
                    background: (!input.trim() || phase === "loading") ? "#E8ECF2" : "linear-gradient(135deg,#4F46E5 0%,#7C3AED 100%)",
                    color: (!input.trim() || phase === "loading") ? C.textMuted : "white",
                    border: "none", cursor: (!input.trim() || phase === "loading") ? "not-allowed" : "pointer",
                    boxShadow: (!input.trim() || phase === "loading") ? "none" : "0 4px 18px rgba(79,70,229,0.35)",
                    transition: "all 0.2s",
                  }}
                >
                  {phase === "loading"
                    ? <><div style={{ width: 15, height: 15, border: "2.5px solid #CBD5E1", borderTopColor: C.indigo, borderRadius: "50%", animation: "spin 0.8s linear infinite" }} /> Scoring features...</>
                    : "✦ Prioritise with AI"}
                </button>
              </div>
            </div>
            <p style={{ fontSize: 11.5, color: C.textMuted, textAlign: "right", marginTop: 6 }}>Ctrl/⌘ + Enter · Powered by Claude {"{claude-sonnet-4-20250514}"}</p>
          </div>

          {/* ERROR */}
          {phase === "error" && (
            <div style={{ background: C.redBg, border: `1px solid ${C.redBorder}`, borderRadius: 10, padding: "14px 18px", marginBottom: 20, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, animation: "fadeUp 0.3s ease" }}>
              <span style={{ fontSize: 13.5, color: C.red }}>⚠️  {error}</span>
              <button onClick={() => setPhase("idle")} style={{ padding: "5px 14px", borderRadius: 8, border: `1px solid ${C.redBorder}`, background: "white", color: C.red, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>Retry</button>
            </div>
          )}

          {/* METRICS */}
          {phase === "done" && (
            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : isTablet ? "1fr 1fr 1fr 1fr" : "1fr 1fr 1fr 1fr", gap: 14, marginBottom: 20, animation: "fadeUp 0.4s ease" }}>
              <MetricCard label="P1 — Ship Now"     value={String(p1.length)} sub="highest priority"    icon="🚀" color={C.teal}   />
              <MetricCard label="P2 — Next Quarter" value={String(p2.length)} sub="plan these"          icon="📅" color={C.amber}  />
              <MetricCard label="P3 — Backlog"      value={String(p3.length)} sub="low priority"        icon="🗂" color={C.red}    />
              <MetricCard label="Avg RICE Score"    value={String(avgRice ?? "—")} sub="portfolio avg" icon="📊" color={avgRice > 40 ? C.teal : avgRice > 15 ? C.amber : C.red} />
            </div>
          )}

          {/* INSIGHT BANNER */}
          {phase === "done" && summary && (
            <div style={{ background: C.card, border: `1.5px solid ${C.border}`, borderLeft: `4px solid ${C.indigo}`, borderRadius: 12, padding: "16px 20px", marginBottom: 20, animation: "fadeUp 0.4s 0.1s both" }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.indigo, letterSpacing: "0.06em", marginBottom: 8 }}>🧠 PM STRATEGIC INSIGHT</div>
              <p style={{ fontSize: 14, color: C.text, lineHeight: 1.65, marginBottom: 14 }}>{summary.pmInsight}</p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 10 }}>
                {[
                  { label: "🏆 Top Feature",  value: summary.topFeature,  bg: C.tealBg,   border: C.tealBorder,   text: C.teal   },
                  { label: "⚡ Quick Win",     value: summary.quickWin,    bg: C.greenBg,  border: C.greenBorder,  text: C.green  },
                  { label: "🎲 Big Bet",       value: summary.bigBet,      bg: C.purpleBg, border: C.purpleBorder, text: C.purple },
                ].map(item => (
                  <div key={item.label} style={{ background: item.bg, border: `1px solid ${item.border}`, borderRadius: 10, padding: "12px 14px" }}>
                    <div style={{ fontSize: 10.5, fontWeight: 700, color: item.text, letterSpacing: "0.06em", marginBottom: 5 }}>{item.label}</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: C.text }}>{item.value}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CATEGORY FILTERS + EXPORT */}
          {phase === "done" && (
            <div id="feature-results" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 10, animation: "fadeUp 0.3s ease" }}>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {categories.map(cat => (
                  <button key={cat} onClick={() => setCatFilter(cat)} style={{
                    padding: "5px 14px", borderRadius: 100, fontSize: 12, fontWeight: 600, cursor: "pointer",
                    border: catFilter === cat ? "none" : `1.5px solid ${C.border}`,
                    background: catFilter === cat ? C.indigo : "white",
                    color: catFilter === cat ? "white" : C.textSub, transition: "all 0.15s",
                  }}>
                    {cat} {cat !== "All" ? `(${features.filter(f => f.category === cat).length})` : `(${features.length})`}
                  </button>
                ))}
              </div>
              <button aria-label="Export results to CSV" onClick={handleExport} style={{
                padding: "9px 20px", borderRadius: 10, fontSize: 13, fontWeight: 600,
                border: `1.5px solid ${C.border}`, background: "white", color: C.text,
                cursor: "pointer", transition: "all 0.2s",
              }}>{exported ? "✓ Downloaded!" : "⬇ Export CSV"}</button>
            </div>
          )}

          {/* LOADING */}
          {phase === "loading" && (
            <div style={{ animation: "fadeUp 0.3s ease" }}>
              <div style={{ fontSize: 12, color: C.textMuted, marginBottom: 14, textAlign: "center" }}>
                ✦ Claude is scoring your features with RICE & WSJF...
              </div>
              {Array.from({ length: 5 }).map((_, i) => <ShimmerCard key={i} i={i} />)}
            </div>
          )}

          {/* RESULTS */}
          {phase === "done" && (
            <div style={{ animation: "fadeUp 0.4s ease" }}>
              {sorted.length === 0 ? (
                <div style={{ textAlign: "center", padding: "32px", color: C.textMuted }}>No features in this category</div>
              ) : (
                sorted.map((f, i) => (
                  <FeatureCard key={f.name} feature={f} rank={i + 1} expanded={expanded === f.name} onToggle={toggleExpand} />
                ))
              )}
              <RiceVsWsjfChart features={sorted} />
            </div>
          )}

          {/* FOOTER */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 7, justifyContent: "center", marginTop: 28 }}>
            {["Claude Sonnet 4.6", "Anthropic API", "RICE Framework", "WSJF Framework", "PM Tooling"].map(t => (
              <span key={t} style={{ padding: "4px 12px", borderRadius: 100, fontSize: 11.5, background: "white", border: `1px solid ${C.border}`, color: C.textMuted, fontWeight: 500 }}>{t}</span>
            ))}
          </div>

        </div>
      </div>
    </ErrorBoundary>
  );
}
