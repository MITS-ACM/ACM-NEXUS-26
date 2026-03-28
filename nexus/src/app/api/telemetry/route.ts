import { NextRequest, NextResponse } from 'next/server';
import { addVisit, classifyBot, getShieldStatus } from '@/lib/metrics-store';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || '127.0.0.1';
    const userAgent = body.userAgent || req.headers.get('user-agent') || 'unknown';

    const visit = addVisit({
      timestamp: body.timestamp || Date.now(),
      ip: typeof ip === 'string' ? ip.split(',')[0].trim() : '127.0.0.1',
      userAgent,
      path: body.path || '/login',
      isBot: body.isBot,
    });

    if (visit.blocked) {
      return NextResponse.json({ status: 'blocked', reason: 'Shield active' }, { status: 403 });
    }

    return NextResponse.json({ status: 'ok', visitId: visit.id });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
