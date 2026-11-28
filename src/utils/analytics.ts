declare global {
  interface Window {
    goatcounter?: {
      count?: (opts: { path: string; title?: string; event?: boolean }) => void;
    };
  }
}

export function trackEvent(eventName: string, title?: string): void {
  if (typeof window === 'undefined') return;
  try {
    if (window.goatcounter && typeof window.goatcounter.count === 'function') {
      window.goatcounter.count({
        path: `event/${eventName}`,
        title: title || eventName,
        event: true,
      });
    }
  } catch {
    // non-fatal analytics failure
  }
}
