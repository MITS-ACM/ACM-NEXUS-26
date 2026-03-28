import { NextRequest, NextResponse } from 'next/server';
import { simulateDDoS, simulateNormalTraffic } from '@/lib/metrics-store';

export async function POST(req: NextRequest) {
  try {
    const { type } = await req.json();

    if (type === 'ddos') {
      simulateDDoS();
      return NextResponse.json({ status: 'ok', message: 'DDoS attack simulated: 250 bot requests injected' });
    } else if (type === 'normal') {
      simulateNormalTraffic();
      return NextResponse.json({ status: 'ok', message: 'Normal traffic simulated: 8 human visits added' });
    }

    return NextResponse.json({ error: 'Invalid type. Use "ddos" or "normal"' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
