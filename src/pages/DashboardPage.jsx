import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { api } from "../api.js";

// ─── Tilt Card ────────────────────────────────────────────────────────────────
function TiltCard({ children, className = "", style = {} }) {
  const onMove = useCallback((e) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rx = (y - 0.5) * -10;
    const ry = (x - 0.5) * 10;
    el.style.transform = `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg) scale3d(1.02,1.02,1.02)`;
  }, []);
  const onLeave = useCallback((e) => {
    e.currentTarget.style.transform = "";
  }, []);

  return (
    <div
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={`tilt-card glass ${className}`}
      style={style}
    >
      {children}
    </div>
  );
}

// ─── Chart Tooltip ────────────────────────────────────────────────────────────
function ChartTip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="glass px-4 py-3 text-sm"
      style={{ border: "1px solid rgba(124,58,237,0.3)" }}
    >
      <p className="text-slate-400 mb-1 text-xs">{label}</p>
      <p className="text-violet-300 font-bold">
        {payload[0].value}{" "}
        <span className="text-slate-500 font-normal">DMs</span>
      </p>
    </div>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({ label, value, icon, accent, sub }) {
  const colors = {
    violet: {
      bg: "rgba(124,58,237,0.12)",
      border: "rgba(124,58,237,0.25)",
      text: "#a78bfa",
      glow: "rgba(124,58,237,0.2)",
    },
    cyan: {
      bg: "rgba(6,182,212,0.12)",
      border: "rgba(6,182,212,0.25)",
      text: "#67e8f9",
      glow: "rgba(6,182,212,0.2)",
    },
    indigo: {
      bg: "rgba(99,102,241,0.12)",
      border: "rgba(99,102,241,0.25)",
      text: "#a5b4fc",
      glow: "rgba(99,102,241,0.2)",
    },
    emerald: {
      bg: "rgba(16,185,129,0.12)",
      border: "rgba(16,185,129,0.25)",
      text: "#6ee7b7",
      glow: "rgba(16,185,129,0.2)",
    },
  };
  const c = colors[accent] || colors.violet;
  return (
    <TiltCard style={{ boxShadow: `0 8px 40px ${c.glow}` }}>
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div
            className="w-10 h-10 flex items-center justify-center text-lg"
            style={{ background: c.bg, border: `1px solid ${c.border}` }}
          >
            {icon}
          </div>
          <span className="text-[10px] text-slate-600 tracking-widest uppercase">
            {sub}
          </span>
        </div>
        <div
          className="text-3xl font-black tabular-nums"
          style={{ color: c.text }}
        >
          {value ?? "—"}
        </div>
        <p className="text-slate-500 text-xs mt-1 tracking-wide">{label}</p>
      </div>
    </TiltCard>
  );
}

// ─── Overview Section ─────────────────────────────────────────────────────────
function Overview({ stats, daily, hourly }) {
  const gradDefs = (
    <defs>
      <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.6} />
        <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
      </linearGradient>
    </defs>
  );

  return (
    <div className="space-y-8">
      {/* Stats row */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Total DMs Sent"
          value={stats?.total?.toLocaleString()}
          icon="✉️"
          accent="violet"
          sub="All time"
        />
        <StatCard
          label="Sent Today"
          value={stats?.today?.toLocaleString()}
          icon="📅"
          accent="cyan"
          sub="UTC day"
        />
        <StatCard
          label="Sent This Week"
          value={stats?.thisWeek?.toLocaleString()}
          icon="📈"
          accent="indigo"
          sub="Last 7 days"
        />
        <StatCard
          label="Reply Rate"
          value={stats ? stats.replyRate + "%" : null}
          icon="💬"
          accent="emerald"
          sub={`${stats?.replied ?? 0} replied`}
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Daily chart */}
        <TiltCard>
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-semibold text-slate-200">DMs Per Day</h3>
                <p className="text-slate-600 text-xs mt-0.5">Last 30 days</p>
              </div>
              <div className="w-2 h-2 rounded-full bg-violet-400 animate-pulse-glow" />
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart
                data={daily}
                margin={{ top: 4, right: 4, left: -20, bottom: 0 }}
              >
                {gradDefs}
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.04)"
                />
                <XAxis
                  dataKey="date"
                  tick={{ fill: "#475569", fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tick={{ fill: "#475569", fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<ChartTip />} />
                <Area
                  type="monotone"
                  dataKey="dms"
                  stroke="#7c3aed"
                  strokeWidth={2}
                  fill="url(#areaGrad)"
                  dot={false}
                  activeDot={{ r: 4, fill: "#a78bfa", strokeWidth: 0 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </TiltCard>

        {/* Hourly chart */}
        <TiltCard>
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-semibold text-slate-200">
                  Hourly Activity
                </h3>
                <p className="text-slate-600 text-xs mt-0.5">
                  Last 24 hours (UTC)
                </p>
              </div>
              <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse-glow" />
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                data={hourly}
                margin={{ top: 4, right: 4, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.04)"
                  vertical={false}
                />
                <XAxis
                  dataKey="hour"
                  tick={{ fill: "#475569", fontSize: 9 }}
                  tickLine={false}
                  axisLine={false}
                  interval={2}
                />
                <YAxis
                  tick={{ fill: "#475569", fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<ChartTip />} />
                <Bar
                  dataKey="dms"
                  fill="rgba(6,182,212,0.7)"
                  radius={[0, 0, 0, 0]}
                  maxBarSize={24}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </TiltCard>
      </div>
    </div>
  );
}

// ─── Messages Section ─────────────────────────────────────────────────────────
function Messages({ messages, setMessages }) {
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");
  const [dirty, setDirty] = useState(false);

  const update = (key, val) => {
    setMessages((m) => ({ ...m, [key]: val }));
    setDirty(true);
  };

  const save = async () => {
    setSaving(true);
    setSaveMsg("");
    try {
      await api.put("/config", messages);
      setSaveMsg("success");
      setDirty(false);
    } catch {
      setSaveMsg("error");
    } finally {
      setSaving(false);
      setTimeout(() => setSaveMsg(""), 4000);
    }
  };

  const FIELDS = [
    {
      key: "greeting",
      label: "Greeting Message",
      accent: "violet",
      note: "Sent immediately after a new follow or like.",
    },
    {
      key: "followup_1",
      label: "Follow-up #1",
      accent: "cyan",
      note: "Sent if no reply after Follow-up Interval.",
    },
    {
      key: "followup_2",
      label: "Follow-up #2",
      accent: "indigo",
      note: "Sent if still no reply after another interval.",
    },
    {
      key: "followup_3",
      label: "Follow-up #3",
      accent: "slate",
      note: "Final follow-up. Bot stops after this.",
    },
  ];

  const accentMap = {
    violet: { border: "rgba(124,58,237,0.4)", label: "#a78bfa" },
    cyan: { border: "rgba(6,182,212,0.4)", label: "#67e8f9" },
    indigo: { border: "rgba(99,102,241,0.4)", label: "#a5b4fc" },
    slate: { border: "rgba(100,116,139,0.3)", label: "#94a3b8" },
  };

  if (!messages)
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center gap-3 text-slate-500">
          <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
            <circle
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="3"
              strokeOpacity="0.25"
            />
            <path
              d="M12 2a10 10 0 0110 10"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="square"
            />
          </svg>
          Loading messages...
        </div>
      </div>
    );

  return (
    <div className="space-y-6">
      {/* Info banner */}
      <div
        className="glass px-5 py-4 flex items-center gap-3"
        style={{
          border: "1px solid rgba(6,182,212,0.2)",
          background: "rgba(6,182,212,0.05)",
        }}
      >
        <svg
          className="w-4 h-4 text-cyan-400 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="square"
            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <p className="text-cyan-300 text-xs">
          Use{" "}
          <code className="font-mono bg-white/10 px-1 py-0.5">{"{name}"}</code>{" "}
          as a placeholder — it will be replaced with the user's first name
          automatically.
        </p>
      </div>

      {/* Message cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {FIELDS.map((f) => {
          const ac = accentMap[f.accent];
          return (
            <div
              key={f.key}
              className="glass p-5 flex flex-col gap-3"
              style={{ border: `1px solid ${ac.border}` }}
            >
              <div className="flex items-center justify-between">
                <span
                  className="text-xs font-bold tracking-widest uppercase"
                  style={{ color: ac.label }}
                >
                  {f.label}
                </span>
                <span className="text-[10px] text-slate-600">
                  {(messages[f.key] || "").length} chars
                </span>
              </div>
              <p className="text-slate-600 text-[11px]">{f.note}</p>
              <textarea
                rows={4}
                value={messages[f.key] || ""}
                onChange={(e) => update(f.key, e.target.value)}
                placeholder={`Enter ${f.label.toLowerCase()}…`}
                className="w-full bg-white/[0.03] border border-white/[0.07] text-slate-200 text-sm p-3 resize-none outline-none placeholder-slate-700 focus:border-violet-500/50 transition-colors font-sans"
                style={{ borderRadius: 0 }}
              />
            </div>
          );
        })}
      </div>

      {/* Save row */}
      <div className="flex items-center gap-4">
        <button
          onClick={save}
          disabled={saving || !dirty}
          className="px-8 py-3 font-bold text-sm tracking-widest uppercase transition-all disabled:opacity-40"
          style={{
            background: dirty
              ? "linear-gradient(135deg, #7c3aed, #6d28d9)"
              : "rgba(124,58,237,0.2)",
            border: "1px solid rgba(124,58,237,0.4)",
            borderRadius: 0,
            boxShadow: dirty ? "0 0 20px rgba(124,58,237,0.35)" : "none",
          }}
        >
          {saving ? (
            <span className="flex items-center gap-2">
              <svg
                className="w-4 h-4 animate-spin"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeOpacity="0.25"
                />
                <path
                  d="M12 2a10 10 0 0110 10"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="square"
                />
              </svg>
              Saving...
            </span>
          ) : (
            "Save Messages"
          )}
        </button>

        {dirty && !saving && (
          <span className="text-amber-400 text-xs flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            Unsaved changes
          </span>
        )}
        {saveMsg === "success" && (
          <span className="text-emerald-400 text-xs flex items-center gap-1.5">
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="square" d="M5 13l4 4L19 7" />
            </svg>
            Saved successfully
          </span>
        )}
        {saveMsg === "error" && (
          <span className="text-red-400 text-xs">
            Failed to save. Try again.
          </span>
        )}
      </div>
    </div>
  );
}

// ─── Activity Section ─────────────────────────────────────────────────────────
function Activity({ recent }) {
  const timeAgo = (d) => {
    if (!d) return "—";
    const secs = Math.floor((Date.now() - new Date(d)) / 1000);
    if (secs < 60) return `${secs}s ago`;
    if (secs < 3600) return `${Math.floor(secs / 60)}m ago`;
    if (secs < 86400) return `${Math.floor(secs / 3600)}h ago`;
    return `${Math.floor(secs / 86400)}d ago`;
  };

  return (
    <div className="glass overflow-hidden">
      <div className="px-6 py-4 border-b border-white/[0.06] flex items-center justify-between">
        <h3 className="font-semibold text-slate-200">Recent DM Activity</h3>
        <span className="text-xs text-slate-600">{recent.length} entries</span>
      </div>
      <div className="overflow-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/[0.06]">
              {["Username", "Trigger", "Sent", "Replied", "Follow-ups"].map(
                (h) => (
                  <th
                    key={h}
                    className="px-6 py-3 text-left text-[10px] font-semibold tracking-widest uppercase text-slate-600"
                  >
                    {h}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {recent.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-6 py-12 text-center text-slate-600 text-sm"
                >
                  No DMs sent yet
                </td>
              </tr>
            ) : (
              recent.map((u, i) => (
                <tr
                  key={i}
                  className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors"
                >
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-7 h-7 flex items-center justify-center text-xs font-bold shrink-0"
                        style={{
                          background: "rgba(124,58,237,0.15)",
                          border: "1px solid rgba(124,58,237,0.2)",
                        }}
                      >
                        {u.username?.[0]?.toUpperCase() ?? "?"}
                      </div>
                      <span className="text-slate-300 font-medium">
                        @{u.username}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-3.5">
                    <span
                      className="text-[11px] font-semibold px-2.5 py-1 tracking-wide uppercase"
                      style={
                        u.trigger === "follow"
                          ? {
                              background: "rgba(124,58,237,0.15)",
                              color: "#a78bfa",
                              border: "1px solid rgba(124,58,237,0.25)",
                            }
                          : {
                              background: "rgba(6,182,212,0.12)",
                              color: "#67e8f9",
                              border: "1px solid rgba(6,182,212,0.25)",
                            }
                      }
                    >
                      {u.trigger}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-slate-500 text-xs">
                    {timeAgo(u.sent_at)}
                  </td>
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-2 h-2 rounded-full ${u.replied ? "bg-emerald-400" : "bg-slate-700"}`}
                      />
                      <span
                        className={`text-xs ${u.replied ? "text-emerald-400" : "text-slate-600"}`}
                      >
                        {u.replied ? "Yes" : "No"}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-3.5">
                    <div className="flex gap-1">
                      {[0, 1, 2].map((n) => (
                        <div
                          key={n}
                          className="w-4 h-4 flex items-center justify-center text-[9px] font-bold"
                          style={{
                            background:
                              n < u.followups_sent
                                ? "rgba(99,102,241,0.3)"
                                : "rgba(255,255,255,0.04)",
                            border: "1px solid rgba(255,255,255,0.05)",
                            color: n < u.followups_sent ? "#a5b4fc" : "#475569",
                          }}
                        >
                          {n + 1}
                        </div>
                      ))}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Sidebar Nav ──────────────────────────────────────────────────────────────
const NAV = [
  {
    id: "overview",
    label: "Overview",
    icon: (
      <svg
        className="w-4 h-4"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="square"
          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
        />
      </svg>
    ),
  },
  {
    id: "messages",
    label: "Messages",
    icon: (
      <svg
        className="w-4 h-4"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="square"
          d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
        />
      </svg>
    ),
  },
  {
    id: "activity",
    label: "Activity",
    icon: (
      <svg
        className="w-4 h-4"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path strokeLinecap="square" d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
  },
];

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const [tab, setTab] = useState("overview");
  const [stats, setStats] = useState(null);
  const [daily, setDaily] = useState([]);
  const [hourly, setHourly] = useState([]);
  const [recent, setRecent] = useState([]);
  const [messages, setMessages] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(null);
  const nav = useNavigate();

  const loadOverview = useCallback(async () => {
    try {
      const [s, d, h] = await Promise.all([
        api.get("/analytics/overview"),
        api.get("/analytics/daily"),
        api.get("/analytics/hourly"),
      ]);
      setStats(s.data);
      setDaily(d.data);
      setHourly(h.data);
      setLastRefresh(new Date());
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMessages = useCallback(async () => {
    const { data } = await api.get("/config");
    setMessages(data);
  }, []);

  const loadRecent = useCallback(async () => {
    const { data } = await api.get("/analytics/recent");
    setRecent(data);
  }, []);

  // Load on tab change
  useEffect(() => {
    if (tab === "overview") loadOverview();
    if (tab === "messages") loadMessages();
    if (tab === "activity") loadRecent();
  }, [tab]);

  // Initial load + auto-refresh every 60s on overview
  useEffect(() => {
    loadOverview();
    const t = setInterval(() => {
      if (tab === "overview") loadOverview();
    }, 60_000);
    return () => clearInterval(t);
  }, []);

  const logout = () => {
    localStorage.removeItem("vx_token");
    nav("/login");
  };

  return (
    <div className="flex h-screen bg-[#07070f] bg-grid overflow-hidden">
      {/* Ambient blobs */}
      <div
        className="fixed top-0 left-0 w-[400px] h-[400px] pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(124,58,237,0.07) 0%, transparent 70%)",
          filter: "blur(60px)",
        }}
      />

      {/* ── Sidebar ─────────────────────────────────────────────────────── */}
      <aside className="w-60 flex flex-col shrink-0 border-r border-white/[0.05] bg-white/[0.015] backdrop-blur-2xl relative z-10">
        {/* Logo */}
        <div className="p-6 border-b border-white/[0.05]">
          <h1 className="text-lg font-black tracking-[0.2em] gradient-text">
            VELOX BOT
          </h1>
          <p className="text-[10px] text-slate-600 tracking-widest uppercase mt-1">
            Control Panel
          </p>
          <div className="flex items-center gap-2 mt-3">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] text-emerald-400 tracking-widest">
              LIVE · tiger.36767789
            </span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-0.5">
          {NAV.map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-medium tracking-wide transition-all"
              style={{
                borderRadius: 0,
                background:
                  tab === item.id ? "rgba(124,58,237,0.15)" : "transparent",
                borderLeft:
                  tab === item.id
                    ? "2px solid #7c3aed"
                    : "2px solid transparent",
                color: tab === item.id ? "#c4b5fd" : "#64748b",
              }}
            >
              <span style={{ color: tab === item.id ? "#a78bfa" : "#475569" }}>
                {item.icon}
              </span>
              {item.label}
            </button>
          ))}
        </nav>

        {/* Bottom */}
        <div className="p-4 border-t border-white/[0.05] space-y-2">
          {lastRefresh && (
            <p className="text-[9px] text-slate-700 text-center tracking-widest">
              REFRESHED {lastRefresh.toLocaleTimeString()}
            </p>
          )}
          <button
            onClick={logout}
            className="w-full py-2 text-xs text-slate-600 hover:text-red-400 border border-white/[0.05] hover:border-red-400/30 transition-all tracking-widest uppercase"
            style={{ borderRadius: 0 }}
          >
            Log Out
          </button>
        </div>
      </aside>

      {/* ── Main ────────────────────────────────────────────────────────── */}
      <main className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto p-8">
          {/* Page Header */}
          <div className="mb-8 flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-black gradient-text tracking-wide">
                {tab === "overview"
                  ? "Analytics Overview"
                  : tab === "messages"
                    ? "Message Templates"
                    : "DM Activity Log"}
              </h2>
              <p className="text-slate-600 text-xs mt-1 tracking-wide">
                {tab === "overview"
                  ? "Real-time performance metrics for your bot"
                  : tab === "messages"
                    ? "Customize greeting and follow-up messages"
                    : "Every direct message sent by the bot"}
              </p>
            </div>
            {tab === "overview" && (
              <button
                onClick={loadOverview}
                className="flex items-center gap-2 px-4 py-2 text-xs text-slate-400 hover:text-violet-300 border border-white/[0.07] hover:border-violet-500/30 transition-all tracking-widest uppercase"
                style={{ borderRadius: 0 }}
              >
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="square"
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
                Refresh
              </button>
            )}
          </div>

          {/* Divider */}
          <div
            className="mb-8 h-px w-full"
            style={{
              background:
                "linear-gradient(90deg, rgba(124,58,237,0.4), rgba(6,182,212,0.2), transparent)",
            }}
          />

          {/* Content */}
          {loading && tab === "overview" ? (
            <div className="flex items-center justify-center h-64">
              <div className="flex items-center gap-3 text-slate-500 text-sm">
                <svg
                  className="w-5 h-5 animate-spin"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeOpacity="0.25"
                  />
                  <path
                    d="M12 2a10 10 0 0110 10"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="square"
                  />
                </svg>
                Loading analytics...
              </div>
            </div>
          ) : tab === "overview" ? (
            <Overview stats={stats} daily={daily} hourly={hourly} />
          ) : tab === "messages" ? (
            <Messages messages={messages} setMessages={setMessages} />
          ) : (
            <Activity recent={recent} />
          )}
        </div>
      </main>
    </div>
  );
}
