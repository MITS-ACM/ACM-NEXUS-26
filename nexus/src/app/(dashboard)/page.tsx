'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';

// ── Types ────────────────────────────────────────────────

interface Visit {
  id: string;
  timestamp: number;
  ip: string;
  userAgent: string;
  path: string;
  isBot: boolean;
  blocked: boolean;
}

interface TrafficPoint {
  time: string;
  timestamp: number;
  total: number;
  humans: number;
  bots: number;
}

interface Metrics {
  totalVisits: number;
  totalHumans: number;
  totalBots: number;
  totalBlocked: number;
  currentRps: number;
  ddosDetected: boolean;
  shieldActive: boolean;
  trafficHistory: TrafficPoint[];
  recentVisits: Visit[];
  websiteOnline: boolean;
}

// ── Color Palette ────────────────────────────────────────

const C = {
  cyan: '#22d3ee',
  blue: '#3b82f6',
  red: '#ef4444',
  rose: '#f43f5e',
  green: '#10b981',
  amber: '#f59e0b',
  purple: '#a855f7',
  slate: '#64748b',
};

// ── Dashboard ────────────────────────────────────────────

export default function DashboardPage() {
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [ddosAlert, setDdosAlert] = useState(false);
  const [simulating, setSimulating] = useState<string | null>(null);

  const fetchMetrics = useCallback(async () => {
    try {
      const res = await fetch('/api/metrics');
      const data: Metrics = await res.json();
      setMetrics(data);
      setDdosAlert(data.ddosDetected);
    } catch {
      // Silently retry
    }
  }, []);

  useEffect(() => {
    fetchMetrics();
    const interval = setInterval(fetchMetrics, 1500);
    return () => clearInterval(interval);
  }, [fetchMetrics]);

  const toggleShield = async () => {
    await fetch('/api/shield', { method: 'POST' });
    fetchMetrics();
  };

  const simulate = async (type: 'ddos' | 'normal') => {
    setSimulating(type);
    await fetch('/api/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type }),
    });
    setTimeout(() => {
      fetchMetrics();
      setSimulating(null);
    }, 500);
  };

  if (!metrics) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-[#020617] space-y-4">
        <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-500 font-mono text-xs animate-pulse">Loading Nexus Intelligence...</p>
      </div>
    );
  }

  const pieData = [
    { name: 'Humans', value: metrics.totalHumans, color: C.cyan },
    { name: 'Bots', value: metrics.totalBots, color: C.rose },
  ];

  return (
    <div className="p-6 lg:p-8 space-y-6 min-h-screen">

      {/* ── TOP BAR: Status + Shield ── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Network Intelligence</h1>
          <p className="text-sm text-slate-500 mt-1">Real-time monitoring of your login page website</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Website status */}
          <div className="flex items-center gap-2 px-4 py-2 bg-[#0a0f1e] border border-[#1e293b] rounded-xl">
            <div className={`w-2.5 h-2.5 rounded-full ${metrics.websiteOnline ? 'bg-emerald-400 shadow-sm shadow-emerald-400/50' : 'bg-red-500'} animate-pulse`} />
            <span className="text-xs font-bold text-slate-300">{metrics.websiteOnline ? 'ONLINE' : 'OFFLINE'}</span>
            <span className="text-[10px] text-slate-500 ml-1">localhost:3000/login</span>
          </div>

          {/* Current RPS */}
          <div className="px-4 py-2 bg-[#0a0f1e] border border-[#1e293b] rounded-xl">
            <span className="text-xs text-slate-500">RPS</span>
            <span className={`ml-2 text-sm font-black ${metrics.currentRps > 15 ? 'text-red-400' : metrics.currentRps > 5 ? 'text-amber-400' : 'text-cyan-400'}`}>
              {metrics.currentRps}
            </span>
          </div>

          {/* Shield toggle */}
          <button
            onClick={toggleShield}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all duration-300 ${
              metrics.shieldActive
                ? 'bg-emerald-500/15 border-2 border-emerald-500/50 text-emerald-400 shadow-lg shadow-emerald-500/10 hover:bg-emerald-500/25'
                : 'bg-slate-800/50 border-2 border-slate-700/50 text-slate-400 hover:border-cyan-500/30 hover:text-cyan-400'
            }`}
          >
            <span className="text-base">{metrics.shieldActive ? '🛡️' : '🔓'}</span>
            {metrics.shieldActive ? 'SHIELD ACTIVE' : 'SHIELD OFF'}
          </button>
        </div>
      </div>

      {/* ── DDOS ALERT BANNER ── */}
      <AnimatePresence>
        {ddosAlert && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="relative overflow-hidden rounded-2xl border-2 border-red-500/40"
          >
            {/* Animated glow background */}
            <div className="absolute inset-0 bg-gradient-to-r from-red-900/30 via-red-800/20 to-red-900/30 animate-pulse" />
            <div className="relative flex items-center justify-between px-6 py-4">
              <div className="flex items-center gap-4">
                <div className="text-3xl animate-bounce">🚨</div>
                <div>
                  <h3 className="text-base font-black text-red-400 tracking-wide">DDOS ATTACK DETECTED</h3>
                  <p className="text-xs text-red-300/70 mt-0.5">
                    Abnormal traffic spike — {metrics.currentRps} requests/second detected. Immediate action recommended.
                  </p>
                </div>
              </div>
              {!metrics.shieldActive && (
                <button
                  onClick={toggleShield}
                  className="px-6 py-2.5 bg-red-500 hover:bg-red-600 text-white text-xs font-black rounded-xl transition-all shadow-lg shadow-red-500/30 hover:shadow-red-500/50 flex items-center gap-2"
                >
                  <span>🛡️</span> ACTIVATE SHIELD NOW
                </button>
              )}
              {metrics.shieldActive && (
                <div className="px-5 py-2.5 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-black rounded-xl flex items-center gap-2">
                  <span>✅</span> SHIELD ENGAGED — BLOCKING BOTS
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── STAT CARDS ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Traffic" value={metrics.totalVisits.toLocaleString()} icon="📈" color={C.cyan} />
        <StatCard label="Human Users" value={metrics.totalHumans.toLocaleString()} icon="👤" color={C.green} />
        <StatCard label="Bots Detected" value={metrics.totalBots.toLocaleString()} icon="🤖" color={C.rose} alert={metrics.totalBots > 50} />
        <StatCard label="Blocked" value={metrics.totalBlocked.toLocaleString()} icon="🚫" color={C.amber} />
      </div>

      {/* ── TRAFFIC GRAPH ── */}
      <div className="bg-[#0a0f1e] border border-[#1e293b]/60 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <span className={`w-2 h-2 rounded-full ${ddosAlert ? 'bg-red-500' : 'bg-cyan-500'} animate-pulse`} />
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">Real-time Traffic (Last 5 min)</h3>
          </div>
          <div className="flex items-center gap-4 text-[10px] font-bold">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-1 rounded bg-cyan-500" /> Humans</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-1 rounded bg-rose-500" /> Bots</span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={metrics.trafficHistory}>
            <defs>
              <linearGradient id="gradHumans" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={C.cyan} stopOpacity={0.25} />
                <stop offset="95%" stopColor={C.cyan} stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gradBots" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={C.rose} stopOpacity={0.35} />
                <stop offset="95%" stopColor={C.rose} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="time" tick={{ fontSize: 9, fill: '#475569' }} interval="preserveStartEnd" />
            <YAxis tick={{ fontSize: 10, fill: '#475569' }} />
            <Tooltip
              contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', fontSize: '11px' }}
              itemStyle={{ color: '#e2e8f0' }}
              labelStyle={{ color: '#64748b', fontWeight: 'bold' }}
            />
            <Area type="monotone" dataKey="humans" stroke={C.cyan} fill="url(#gradHumans)" strokeWidth={2.5} />
            <Area type="monotone" dataKey="bots" stroke={C.rose} fill="url(#gradBots)" strokeWidth={2.5} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* ── BOTTOM ROW ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Pie Chart */}
        <div className="bg-[#0a0f1e] border border-[#1e293b]/60 rounded-2xl p-6">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4">Human vs Bot Ratio</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={pieData}
                innerRadius={55}
                outerRadius={80}
                paddingAngle={4}
                dataKey="value"
                stroke="none"
              >
                {pieData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '10px', fontSize: '11px' }}
                itemStyle={{ color: '#e2e8f0' }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-6 mt-2">
            <div className="text-center">
              <div className="text-lg font-black text-cyan-400">{metrics.totalHumans}</div>
              <div className="text-[9px] text-slate-500 font-bold uppercase">Humans</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-black text-rose-400">{metrics.totalBots}</div>
              <div className="text-[9px] text-slate-500 font-bold uppercase">Bots</div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-[#0a0f1e] border border-[#1e293b]/60 rounded-2xl p-6">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4">Recent Activity Feed</h3>
          <div className="space-y-1.5 max-h-[320px] overflow-y-auto pr-2">
            {metrics.recentVisits.map((v) => (
              <div
                key={v.id}
                className={`flex items-center justify-between p-2.5 rounded-lg text-[11px] font-mono transition-colors ${
                  v.blocked
                    ? 'bg-red-500/5 border border-red-500/10'
                    : v.isBot
                      ? 'bg-rose-500/5 border border-rose-500/10'
                      : 'bg-slate-800/30 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-sm">
                    {v.blocked ? '🚫' : v.isBot ? '🤖' : '👤'}
                  </span>
                  <span className="text-slate-400 w-28 truncate">{v.ip}</span>
                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${v.isBot ? 'bg-rose-500/15 text-rose-400' : 'bg-cyan-500/15 text-cyan-400'}`}>
                    {v.isBot ? 'BOT' : 'HUMAN'}
                  </span>
                  <span className="text-slate-500 truncate max-w-[200px]">{v.path}</span>
                </div>
                <div className="flex items-center gap-3">
                  {v.blocked && (
                    <span className="px-1.5 py-0.5 rounded bg-red-500/15 text-red-400 text-[9px] font-bold">BLOCKED</span>
                  )}
                  <span className="text-slate-600 text-[10px]">
                    {new Date(v.timestamp).toLocaleTimeString('en-US', { hour12: false })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── SIMULATION PANEL ── */}
      <div className="bg-[#0a0f1e] border border-[#1e293b]/60 rounded-2xl p-6">
        <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-1">Simulation Controls</h3>
        <p className="text-[11px] text-slate-500 mb-4">Inject simulated traffic to test dashboard responses.</p>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => simulate('normal')}
            disabled={simulating !== null}
            className="px-5 py-2.5 bg-cyan-500/10 border border-cyan-500/25 text-cyan-400 rounded-xl text-xs font-bold hover:bg-cyan-500/20 transition-all disabled:opacity-40 flex items-center gap-2"
          >
            {simulating === 'normal' ? (
              <span className="w-3 h-3 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
            ) : (
              <span>👤</span>
            )}
            Simulate Normal Traffic
          </button>
          <button
            onClick={() => simulate('ddos')}
            disabled={simulating !== null}
            className="px-5 py-2.5 bg-red-500/10 border border-red-500/25 text-red-400 rounded-xl text-xs font-bold hover:bg-red-500/20 transition-all disabled:opacity-40 flex items-center gap-2"
          >
            {simulating === 'ddos' ? (
              <span className="w-3 h-3 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
            ) : (
              <span>💥</span>
            )}
            Simulate DDoS Attack
          </button>
        </div>
      </div>
    </div>
  );
}

// ── StatCard Component ───────────────────────────────────

function StatCard({ label, value, icon, color, alert }: {
  label: string;
  value: string;
  icon: string;
  color: string;
  alert?: boolean;
}) {
  return (
    <motion.div
      className={`bg-[#0a0f1e] border rounded-2xl p-5 ${alert ? 'border-red-500/30' : 'border-[#1e293b]/60'}`}
      whileHover={{ y: -2, borderColor: `${color}40` }}
      transition={{ duration: 0.2 }}
    >
      <div className="flex justify-between items-start mb-3">
        <span className="text-xl">{icon}</span>
        {alert && <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />}
      </div>
      <div className="text-2xl font-black mb-1" style={{ color }}>{value}</div>
      <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{label}</div>
    </motion.div>
  );
}
