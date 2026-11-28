const DEFAULT_SITE_URL = 'https://pyversesaif.vercel.app/';

export function getPublicSiteUrl(): string {
  if (typeof window === 'undefined') return DEFAULT_SITE_URL;
  const { origin, pathname, hostname } = window.location;
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return DEFAULT_SITE_URL;
  }
  const normalizedPath = pathname.startsWith('/PyConcept_Web') ? '/PyConcept_Web/' : '/';
  return `${origin}${normalizedPath}`;
}

export function getDisplaySiteHost(): string {
  const full = getPublicSiteUrl();
  return full.replace(/^https?:\/\//, '').replace(/\/$/, '');
}
