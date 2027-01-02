export interface ParsedVisitRequest {
  ipAddress: string;
  userAgent: string;
  deviceType: string;
  browser: string;
  os: string;
  country: string | null;
  city: string | null;
  referer: string | null;
}

export function parseUserAgent(ua: string): {
  deviceType: string;
  browser: string;
  os: string;
} {
  const lower = ua.toLowerCase();

  let deviceType = 'Desktop';
  if (/bot|crawl|spider|slurp|curl|wget|python-requests|headless/i.test(lower)) {
    deviceType = 'Bot';
  } else if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(lower)) {
    deviceType = 'Tablet';
  } else if (/mobile|iphone|ipod|android.*mobile|blackberry|iemobile|opera mini/i.test(lower)) {
    deviceType = 'Mobile';
  }

  let os = 'Other';
  if (/windows nt/i.test(lower)) os = 'Windows';
  else if (/iphone|ipad|ipod/i.test(lower)) os = 'iOS';
  else if (/mac os x|macintosh/i.test(lower)) os = 'macOS';
  else if (/android/i.test(lower)) os = 'Android';
  else if (/linux/i.test(lower)) os = 'Linux';
  else if (/cros/i.test(lower)) os = 'ChromeOS';

  let browser = 'Other';
  if (/edg\//i.test(lower)) browser = 'Edge';
  else if (/opr\/|opera/i.test(lower)) browser = 'Opera';
  else if (/samsungbrowser/i.test(lower)) browser = 'Samsung Internet';
  else if (/chrome|crios/i.test(lower) && !/edg\//i.test(lower)) browser = 'Chrome';
  else if (/firefox|fxios/i.test(lower)) browser = 'Firefox';
  else if (/safari/i.test(lower) && !/chrome|crios/i.test(lower)) browser = 'Safari';

  return { deviceType, browser, os };
}

export function extractVisitMetadata(req: Request): ParsedVisitRequest {
  const forwarded = req.headers.get('x-forwarded-for');
  const ipAddress =
    (forwarded ? forwarded.split(',')[0]?.trim() : '') ||
    req.headers.get('x-real-ip')?.trim() ||
    'unknown';

  const userAgent = (req.headers.get('user-agent') || 'unknown').slice(0, 300);
  const { deviceType, browser, os } = parseUserAgent(userAgent);

  const country = req.headers.get('x-vercel-ip-country')?.trim() || null;
  const rawCity = req.headers.get('x-vercel-ip-city')?.trim() || null;
  let city: string | null = rawCity;
  if (rawCity) {
    try {
      city = decodeURIComponent(rawCity);
    } catch {
      city = rawCity;
    }
  }

  const referer = req.headers.get('referer')?.slice(0, 300) || null;

  return {
    ipAddress: ipAddress.slice(0, 80),
    userAgent,
    deviceType,
    browser,
    os,
    country,
    city,
    referer,
  };
}
