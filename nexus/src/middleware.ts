import { NextRequest, NextResponse } from 'next/server';

/**
 * Middleware that intercepts every incoming HTTP request and logs it
 * to the telemetry API. This catches ALL clients: browsers, curl,
 * Invoke-WebRequest, Python scripts, DoS tools, etc.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip static file extensions (images, fonts, etc.)
  const ext = pathname.split('.').pop();
  const staticExts = ['ico', 'png', 'jpg', 'jpeg', 'gif', 'svg', 'webp', 'woff', 'woff2', 'ttf', 'css', 'js', 'map'];
  if (ext && staticExts.includes(ext.toLowerCase())) {
    return NextResponse.next();
  }

  // Build telemetry payload from raw HTTP headers
  const telemetryData = {
    userAgent: request.headers.get('user-agent') || 'unknown',
    path: pathname,
    timestamp: Date.now(),
    ip: request.headers.get('x-forwarded-for')
      || request.headers.get('x-real-ip')
      || request.ip
      || '127.0.0.1',
  };

  // Fire-and-forget: POST to our own telemetry API
  // This runs on the Node.js server, so curl/wget/powershell all get captured
  const telemetryUrl = new URL('/api/telemetry', request.url);
  fetch(telemetryUrl.toString(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(telemetryData),
  }).catch(() => {
    // Silently ignore — don't break the original request
  });

  return NextResponse.next();
}

// Only run middleware on page routes — exclude API routes, Next.js internals
export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|_next/webpack-hmr|__nextjs).*)',
  ],
};
