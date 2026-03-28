// ── In-Memory Metrics Store ──────────────────────────────
// Persists across hot reloads in development via globalThis

export interface Visit {
  id: string;
  timestamp: number;
  ip: string;
  userAgent: string;
  path: string;
  isBot: boolean;
  blocked: boolean;
}

export interface TrafficPoint {
  time: string;
  timestamp: number;
  total: number;
  humans: number;
  bots: number;
}

interface StoreState {
  visits: Visit[];
  shieldActive: boolean;
  initialized: boolean;
}

const BOT_SIGNATURES = [
  'python-requests', 'curl/', 'curl.exe', 'wget/', 'scrapy', 'bot', 'crawler',
  'spider', 'headlesschrome', 'phantomjs', 'selenium', 'go-http-client',
  'httpie', 'axios/', 'node-fetch', 'undici', 'libwww', 'java/',
  'powershell', 'windowspowershell', 'invoke-webrequest', 'httpunit',
  'apache-httpclient', 'okhttp', 'postman', 'insomnia', 'ab/', 'wrk/',
  'siege', 'hey/', 'vegeta', 'locust', 'jmeter', 'artillery',
];

// ── Global singleton store ───────────────────────────────

declare global {
  var __nexusMetricsStore: StoreState | undefined;
}

function getStore(): StoreState {
  if (!global.__nexusMetricsStore) {
    global.__nexusMetricsStore = {
      visits: [],
      shieldActive: false,
      initialized: false,
    };
  }

  // Seed initial data on first access
  if (!global.__nexusMetricsStore.initialized) {
    global.__nexusMetricsStore.initialized = true;
    seedInitialData(global.__nexusMetricsStore);
  }

  return global.__nexusMetricsStore;
}

function seedInitialData(store: StoreState) {
  const now = Date.now();
  const humanUAs = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15',
    'Mozilla/5.0 (X11; Linux x86_64; rv:125.0) Gecko/20100101 Firefox/125.0',
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4_1 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148',
  ];

  // Add ~40 human visits spread over the last 5 minutes
  for (let i = 0; i < 40; i++) {
    const ts = now - Math.floor(Math.random() * 5 * 60 * 1000);
    store.visits.push({
      id: `seed_h_${i}`,
      timestamp: ts,
      ip: `192.168.${Math.floor(Math.random() * 5)}.${Math.floor(Math.random() * 254) + 1}`,
      userAgent: humanUAs[Math.floor(Math.random() * humanUAs.length)],
      path: '/login',
      isBot: false,
      blocked: false,
    });
  }

  // Add ~8 bot visits
  const botUAs = ['python-requests/2.31.0', 'Googlebot/2.1', 'curl/8.4.0'];
  for (let i = 0; i < 8; i++) {
    const ts = now - Math.floor(Math.random() * 5 * 60 * 1000);
    store.visits.push({
      id: `seed_b_${i}`,
      timestamp: ts,
      ip: `45.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
      userAgent: botUAs[Math.floor(Math.random() * botUAs.length)],
      path: '/login',
      isBot: true,
      blocked: false,
    });
  }

  // Sort by timestamp
  store.visits.sort((a, b) => a.timestamp - b.timestamp);
}

// ── Public API ────────────────────────────────────────────

export function classifyBot(userAgent: string): boolean {
  const ua = userAgent.toLowerCase();
  return BOT_SIGNATURES.some(sig => ua.includes(sig));
}

export function addVisit(data: {
  timestamp: number;
  ip: string;
  userAgent: string;
  path: string;
  isBot?: boolean;
}): Visit {
  const store = getStore();
  const isBot = data.isBot ?? classifyBot(data.userAgent);

  const visit: Visit = {
    id: `v_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    timestamp: data.timestamp,
    ip: data.ip,
    userAgent: data.userAgent,
    path: data.path,
    isBot,
    blocked: store.shieldActive && isBot,
  };

  store.visits.push(visit);

  // Cap at 10k visits
  if (store.visits.length > 10000) {
    store.visits = store.visits.slice(-5000);
  }

  return visit;
}

export function getMetrics() {
  const store = getStore();
  const now = Date.now();
  const fiveMinAgo = now - 5 * 60 * 1000;
  const recentVisits = store.visits.filter(v => v.timestamp > fiveMinAgo);

  // Build traffic history: 5-second buckets over last 5 minutes
  const bucketMs = 5000;
  const trafficHistory: TrafficPoint[] = [];

  for (let t = fiveMinAgo; t < now; t += bucketMs) {
    const bucket = recentVisits.filter(v => v.timestamp >= t && v.timestamp < t + bucketMs);
    const humans = bucket.filter(v => !v.isBot).length;
    const bots = bucket.filter(v => v.isBot).length;
    trafficHistory.push({
      time: new Date(t).toLocaleTimeString('en-US', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
      timestamp: t,
      total: bucket.length,
      humans,
      bots,
    });
  }

  // Current RPS (last 5 seconds)
  const last5s = store.visits.filter(v => v.timestamp > now - 5000);
  const currentRps = Math.round((last5s.length / 5) * 10) / 10;

  // DDoS detection: RPS > 15
  const ddosDetected = currentRps > 15;

  const allVisits = store.visits;
  const totalHumans = allVisits.filter(v => !v.isBot).length;
  const totalBots = allVisits.filter(v => v.isBot).length;
  const totalBlocked = allVisits.filter(v => v.blocked).length;

  return {
    totalVisits: allVisits.length,
    totalHumans,
    totalBots,
    totalBlocked,
    currentRps,
    ddosDetected,
    shieldActive: store.shieldActive,
    trafficHistory,
    recentVisits: allVisits.slice(-25).reverse(),
    websiteOnline: true,
  };
}

export function toggleShield(): boolean {
  const store = getStore();
  store.shieldActive = !store.shieldActive;
  return store.shieldActive;
}

export function getShieldStatus(): boolean {
  return getStore().shieldActive;
}

export function simulateDDoS() {
  const now = Date.now();
  const botUAs = [
    'python-requests/2.31.0',
    'Go-http-client/2.0',
    'curl/8.4.0',
    'Scrapy/2.11.0',
    'node-fetch/3.3.0',
  ];
  const paths = ['/login', '/api/auth', '/admin', '/wp-login.php', '/xmlrpc.php'];

  for (let i = 0; i < 250; i++) {
    addVisit({
      timestamp: now - Math.floor(Math.random() * 4000),
      ip: `${Math.floor(Math.random() * 223) + 1}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
      userAgent: botUAs[Math.floor(Math.random() * botUAs.length)],
      path: paths[Math.floor(Math.random() * paths.length)],
      isBot: true,
    });
  }
}

export function simulateNormalTraffic() {
  const now = Date.now();
  const humanUAs = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15',
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4_1) Mobile/15E148',
  ];

  for (let i = 0; i < 8; i++) {
    addVisit({
      timestamp: now - Math.floor(Math.random() * 3000),
      ip: `192.168.1.${Math.floor(Math.random() * 254) + 1}`,
      userAgent: humanUAs[Math.floor(Math.random() * humanUAs.length)],
      path: '/login',
    });
  }
}
