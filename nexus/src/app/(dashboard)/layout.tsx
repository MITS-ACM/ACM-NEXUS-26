'use client';

import { usePathname } from 'next/navigation';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen bg-[#020617]">
      {/* ── Sidebar ── */}
      <aside className="w-64 bg-[#0a0f1e] border-r border-[#1e293b]/60 flex flex-col fixed h-full z-10">
        {/* Logo */}
        <div className="p-6 border-b border-[#1e293b]/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white text-sm font-black shadow-lg shadow-cyan-500/20">
              N
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-wider text-white">NEXUS</h1>
              <p className="text-[9px] text-slate-500 tracking-[0.25em] uppercase font-semibold">
                Intelligence
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-5 px-3 space-y-1">
          <NavItem icon="📊" label="Dashboard" href="/" active={pathname === '/'} />

          <div className="pt-5 pb-2">
            <p className="text-[9px] text-slate-600 uppercase tracking-[0.2em] px-3 font-bold">
              Monitored Sites
            </p>
          </div>
          <a
            href="/login"
            target="_blank"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-400 hover:bg-[#1e293b]/50 hover:text-slate-200 transition-all duration-200 group"
          >
            <span className="text-base">🌐</span>
            Login Page
            <span className="ml-auto text-[9px] text-slate-600 group-hover:text-cyan-500 transition-colors">↗</span>
          </a>

          <div className="pt-5 pb-2">
            <p className="text-[9px] text-slate-600 uppercase tracking-[0.2em] px-3 font-bold">
              System
            </p>
          </div>
          <NavItem icon="⚙️" label="Settings" href="#" />
        </nav>

        {/* Status */}
        <div className="p-4 border-t border-[#1e293b]/60">
          <div className="flex items-center gap-2 text-[11px] text-slate-500 font-medium">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-sm shadow-emerald-500/50" />
            System Active
          </div>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="flex-1 ml-64 min-h-screen bg-[#020617]">
        {children}
      </main>
    </div>
  );
}

function NavItem({
  icon,
  label,
  href,
  active = false,
}: {
  icon: string;
  label: string;
  href: string;
  active?: boolean;
}) {
  return (
    <a
      href={href}
      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ${
        active
          ? 'bg-cyan-500/10 text-cyan-400 font-semibold border border-cyan-500/20'
          : 'text-slate-400 hover:bg-[#1e293b]/50 hover:text-slate-200'
      }`}
    >
      <span className="text-base">{icon}</span>
      {label}
    </a>
  );
}
