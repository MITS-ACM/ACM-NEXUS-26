/**
 * API client for the Nexus Foresight orchestrator.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export interface DashboardStats {
  total_sessions: number;
  human_sessions: number;
  bot_sessions: number;
  challenged_sessions: number;
  ghosted_sessions: number;
  avg_risk_score: number;
}

export interface ThreatEvent {
  id: string;
  session_id: string;
  path: string;
  method: string;
  user_agent: string;
  timestamp: string;
  ghost_request_num: string;
  risk_score?: string;
}

export interface ClassifiedEntry {
  ip: string;
  timestamp: string;
  method: string;
  path: string;
  status: number;
  user_agent: string;
  bytes: number;
  category: string;
  confidence: number;
}

export interface LogUploadResult {
  total_lines: number;
  classified: number;
  taxonomy: Record<string, number>;
  entries: ClassifiedEntry[];
}

export async function fetchStats(): Promise<DashboardStats> {
  const res = await fetch(`${API_BASE}/api/stats`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Stats fetch failed: ${res.status}`);
  return res.json();
}

export async function fetchThreatStream(count = 50): Promise<ThreatEvent[]> {
  const res = await fetch(`${API_BASE}/api/threats/stream?count=${count}`, {
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Threat stream fetch failed: ${res.status}`);
  const data = await res.json();
  return data.events;
}

export async function uploadLogFile(file: File): Promise<LogUploadResult> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${API_BASE}/api/logs/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) throw new Error(`Log upload failed: ${res.status}`);
  return res.json();
}

export async function fetchSession(sessionId: string): Promise<Record<string, string>> {
  const res = await fetch(`${API_BASE}/api/sessions/${sessionId}`, {
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Session fetch failed: ${res.status}`);
  return res.json();
}
