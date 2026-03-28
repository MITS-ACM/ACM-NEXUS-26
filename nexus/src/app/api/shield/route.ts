import { NextResponse } from 'next/server';
import { toggleShield, getShieldStatus } from '@/lib/metrics-store';

export async function POST() {
  const newStatus = toggleShield();
  return NextResponse.json({ shieldActive: newStatus });
}

export async function GET() {
  return NextResponse.json({ shieldActive: getShieldStatus() });
}
